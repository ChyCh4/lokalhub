using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Cryptography;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Json;
using System.Text.Json.Serialization;
using LokalHub.Api.Controllers;
using LokalHub.Api.Data;
using LokalHub.Api.Dtos;
using LokalHub.Api.Models;
using LokalHub.Api.Models.Enums;
using LokalHub.Api.Services;
using Microsoft.EntityFrameworkCore;

if (args.Contains("--smtp-local"))
{
    var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["RentalReminders:From"] = "test@example.invalid",
        ["RentalReminders:To"] = "rental@example.invalid",
        ["RentalReminders:Host"] = "127.0.0.1",
        ["RentalReminders:Port"] = "25877"
    }).Build();
    var mail = new RentalMailer(config);
    foreach (var days in new[] {60, 30})
        await mail.SendAsync(123, new DateOnly(2030, 3, 31), days, default);
    return;
}

// Test host only. Use an isolated MySQL process on loopback with an empty data directory.
var database = "lh28_test_" + Guid.NewGuid().ToString("N");
var connection = $"Server=127.0.0.1;Port=33987;User ID=root;Database={database};Pooling=false";
var builder = WebApplication.CreateBuilder(args);
builder.Logging.SetMinimumLevel(LogLevel.Error);
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddDbContext<AppDbContext>(o => o.UseMySQL(connection));
builder.Services.AddScoped<RentalContractService>();
builder.Services.AddControllers().AddApplicationPart(typeof(RentalContractsController).Assembly)
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
var key = new SymmetricSecurityKey(RandomNumberGenerator.GetBytes(32));
builder.Services.AddAuthentication("Bearer").AddJwtBearer(o =>
{
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidIssuer = "lh-test", ValidAudience = "rental-test", IssuerSigningKey = key,
        ValidateIssuerSigningKey = true, ValidateLifetime = true, ClockSkew = TimeSpan.Zero
    };
});
await using var app = builder.Build();
app.UseAuthentication();
app.MapControllers();
var runBrowser = Environment.GetEnvironmentVariable("LH_BROWSER") == "1";
if (runBrowser)
{
    var dist = Path.GetFullPath("app/frontend/dist");
    app.UseStaticFiles(new StaticFileOptions {
        FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(dist)
    });
    app.MapGet("/najem", () => Results.File(Path.Combine(dist,"index.html"), "text/html"));
}
await using var scope = app.Services.CreateAsyncScope();
var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
await db.Database.MigrateAsync();
var floor = new Floor { Building = new Building { Code="A", Investment = new Investment { Name="Test" } } };
var units = Enumerable.Range(1,4).Select(i => new Unit { Number="A"+i, Floor=floor,
    Purpose=i==4 ? UnitPurpose.Sale : UnitPurpose.Rent }).ToArray();
var client = new Client { FirstName="Test", LastName="Najem" };
var employee = new AppUser { UserName="test" };
db.AddRange(units);
db.AddRange(client, employee);
await db.SaveChangesAsync();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.Single()+"/api/rental-contracts/") };
int count=0;
void Check(bool ok,string name)
{
    if (!ok) throw new Exception("FAIL "+name);
    Console.WriteLine($"PASS {++count} {name}");
}
async Task<HttpResponseMessage> Expect(Task<HttpResponseMessage> request, int code,string name)
{
    var response=await request;
    Check((int)response.StatusCode==code, name+" HTTP "+(int)response.StatusCode);
    return response;
}
var today=DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeBySystemTimeZoneId(DateTime.UtcNow,"Europe/Warsaw"));
var end=today.AddDays(60);
var input=new CreateRental("N1",units[0].Id,client.Id,today.AddDays(-10),end,2500,1000,10);
Task<HttpResponseMessage> Create(CreateRental c)=>http.PostAsJsonAsync("",c);
async Task<UnitStatus> Status(int index)=>await db.Units.AsNoTracking().Where(u=>u.Id==units[index].Id).Select(u=>u.Status).SingleAsync();
await Expect(http.GetAsync(""),401,"anonymous");
void SignIn(string role, int minutes = 10, string audience = "rental-test")
{
    var jwt = new JwtSecurityToken("lh-test", audience, new[]{new Claim("role", role)},
        expires: DateTime.UtcNow.AddMinutes(minutes),
        signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));
    http.DefaultRequestHeaders.Authorization = new("Bearer", new JwtSecurityTokenHandler().WriteToken(jwt));
}
SignIn("Administrator", -1);
await Expect(http.GetAsync(""),401,"expired JWT");
SignIn("Administrator", audience: "other");
await Expect(http.GetAsync(""),401,"wrong JWT audience");
SignIn("Klient");
await Expect(http.GetAsync(""),403,"client");
SignIn("Zarząd");
await Expect(http.GetAsync(""),200,"board");
await Expect(Create(input),403,"board write");
Check(!(await http.GetFromJsonAsync<JsonElement>("options")).GetProperty("canEdit").GetBoolean(),"read-only options");
SignIn("Opiekun najmu");
var options=await http.GetFromJsonAsync<JsonElement>("options");
Check(options.GetProperty("units").GetArrayLength()==3,"rental options");
await Expect(Create(input with { EndDate=input.StartDate }),400,"dates");
await Expect(Create(input with { Rent=0 }),400,"rent");
await Expect(Create(input with { Deposit=-1 }),400,"deposit");
await Expect(Create(input with { PaymentDay=32 }),400,"day");
await Expect(Create(input with { ClientId=-1 }),404,"unknown client");
await Expect(Create(input with { UnitId=units[3].Id }),409,"sale unit");
var created=await Expect(Create(input),201,"create");
var id=await created.Content.ReadFromJsonAsync<int>();
await Expect(http.GetAsync(created.Headers.Location!),200,"location");
Check(await Status(0)==UnitStatus.Rented,"claimed");
await Expect(Create(input with { UnitId=units[1].Id }),409,"duplicate");
Check(await Status(1)==UnitStatus.Available,"rollback");
var race=await Task.WhenAll("AB".Select(n=>Create(input with { UnitId=units[1].Id, Number=n.ToString(), EndDate=end.AddDays(1) })));
Check(race.Select(r=>(int)r.StatusCode).Order().SequenceEqual(new[]{201,409}),"concurrent requests");
Check(await db.RentalContracts.CountAsync(c=>c.UnitId==units[1].Id)==1,"one contract");
async Task<int> Ending()=> (await http.GetFromJsonAsync<RentalRow[]>("?ending=true"))!.Length;
Check(await Ending()==1,"day 60 included, 61 excluded");
await Expect(http.PostAsJsonAsync(id+"/extend",new ExtendRental(end,end,2600)),400,"invalid extension");
await Expect(http.PostAsJsonAsync(id+"/extend",new ExtendRental(end,end.AddDays(10),2600)),200,"extend");
Check(await Ending()==0,"reminder moved");
await Expect(http.PostAsJsonAsync(id+"/extend",new ExtendRental(end,end.AddDays(20),2700)),409,"stale extension");
var newEnd=end.AddDays(10);
Task<HttpResponseMessage> End()=>http.PostAsJsonAsync(id+"/end",new EndRental(newEnd));
await Expect(End(),409,"missing return");
var handover=new Handover { UnitId=units[0].Id, RentalContractId=id, Kind=HandoverKind.Return, EmployeeId=employee.Id, Date=today };
db.Handovers.Add(handover);
await db.SaveChangesAsync();
await Expect(End(),409,"unapproved return");
handover.IsApproved=true;
await db.SaveChangesAsync();
await Expect(End(),200,"approved return");
Check(await Status(0)==UnitStatus.Available,"released");
await Expect(End(),409,"repeated end");
Check(await db.UnitHistory.CountAsync(h=>h.UnitId==units[0].Id)==3,"history");
db.RentCharges.Add(new RentCharge { RentalContractId=id, Period="2025-01", DueDate=today.AddDays(-1), Rent=2500 });
db.Tickets.Add(new Ticket { ClientId=client.Id, UnitId=units[0].Id, Title="Test", CreatedAt=DateTime.UtcNow });
await db.SaveChangesAsync();
Check((await http.GetFromJsonAsync<RentalRow[]>("?overdue=true"))!.Single().Id==id,"overdue filter");
var tenant = await http.GetFromJsonAsync<JsonElement>("tenants/"+client.Id);
Check(tenant.GetProperty("charges").GetArrayLength()==1 && tenant.GetProperty("tickets").GetArrayLength()==1,"tenant ledger");
await Expect(http.GetAsync("tenants/99999"),404,"missing tenant");
var sink = new TestMailer();
var reminders = new RentalReminders(db, sink, app.Services.GetRequiredService<ILogger<RentalReminders>>());
var activeId = await db.RentalContracts.Where(c=>c.UnitId==units[1].Id).Select(c=>c.Id).SingleAsync();
await reminders.RunAsync(today, default);
Check(sink.Messages.Count==0,"skip ended and day 61");
await reminders.RunAsync(today.AddDays(1), default);
await reminders.RunAsync(today.AddDays(1), default);
Check(sink.Messages.SequenceEqual(new[]{(activeId,60)}),"60 days, no duplicate");
await Expect(http.PostAsJsonAsync(activeId+"/extend",new ExtendRental(end.AddDays(1),end.AddDays(2),null)),200,"extend after first notice");
await reminders.RunAsync(today.AddDays(31), default);
Check(sink.Messages.Count==1,"old reminder suppressed");
await reminders.RunAsync(today.AddDays(32), default);
Check(sink.Messages.SequenceEqual(new[]{(activeId,60),(activeId,30)}),"new 30-day reminder");
if (runBrowser)
{
    var start = new System.Diagnostics.ProcessStartInfo("python") { UseShellExecute=false };
    start.Environment["LH_TEST_TOKEN"] = http.DefaultRequestHeaders.Authorization!.Parameter;
    start.ArgumentList.Add("tests/rental_browser.py");
    start.ArgumentList.Add(app.Urls.Single());
    using var browser = System.Diagnostics.Process.Start(start)!;
    await browser.WaitForExitAsync();
    Check(browser.ExitCode==0,"browser form");
    Check(await db.RentalContracts.AsNoTracking().AnyAsync(c => c.Number=="E2E-01" &&
        c.EndDate==new DateOnly(2091,2,1) && c.Rent==3333),"browser changes persisted");
}
await app.StopAsync();
Console.WriteLine($"TOTAL {count} PASS");

sealed class TestMailer : IRentalMailer
{
    public List<(int, int)> Messages { get; } = [];
    public Task SendAsync(int contractId, DateOnly end, int days, CancellationToken ct)
    {
        Messages.Add((contractId,days));
        return Task.CompletedTask;
    }
}
