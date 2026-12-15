import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { appTheme } from './theme/theme';
import { MainLayout } from './components/layout/MainLayout';
import { PlaceholderPage } from './pages/PlaceholderPage';

export function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route
              path="/"
              element={
                <PlaceholderPage
                  title="Dashboard zarządczy"
                  owner="Jakub Kalinowski"
                  description="Podsumowanie KPI sprzedaży, statusów lokali i zaległości dla 3 inwestycji."
                />
              }
            />
            <Route
              path="/lokale"
              element={
                <PlaceholderPage
                  title="Inwestycje i lokale"
                  owner="Brajan Arendt"
                  description="Zarządzanie inwestycjami, budynkami, lokalami oraz ich statusami."
                />
              }
            />
            <Route
              path="/cennik"
              element={
                <PlaceholderPage
                  title="Cennik i raport dane.gov.pl"
                  owner="Brajan Arendt"
                  description="Historia cen lokali oraz automatyczne generowanie raportu do portalu dane.gov.pl."
                />
              }
            />
            <Route
              path="/sprzedaz"
              element={
                <PlaceholderPage
                  title="Sprzedaż: klienci, rezerwacje, umowy, transze"
                  owner="Jakub Kalinowski"
                  description="Obsługa procesu sprzedaży lokali, rezerwacji czasowych i harmonogramów transz."
                />
              }
            />
            <Route
              path="/najem"
              element={
                <PlaceholderPage
                  title="Najem: najemcy i umowy"
                  owner="Igor Mierzejek"
                  description="Ewidencja najemców oraz obsługa umów najmu lokali."
                />
              }
            />
            <Route
              path="/rozliczenia"
              element={
                <PlaceholderPage
                  title="Rozliczenia czynszu i mediów"
                  owner="Igor Mierzejek"
                  description="Naliczanie opłat czynszowych, rozliczenia mediów i kontrola zaległości."
                />
              }
            />
            <Route
              path="/zgloszenia"
              element={
                <PlaceholderPage
                  title="Zgłoszenia usterek i awarii"
                  owner="Bartek Celmer"
                  description="Obsługa zgłoszeń serwisowych, awarii oraz zmian lokatorskich."
                />
              }
            />
            <Route
              path="/protokoly"
              element={
                <PlaceholderPage
                  title="Protokoły zdawczo-odbiorcze"
                  owner="Bartek Celmer"
                  description="Tworzenie i archiwizacja protokołów przekazania i odbioru lokali."
                />
              }
            />
            <Route
              path="/raporty"
              element={
                <PlaceholderPage
                  title="Raporty operacyjne"
                  owner="Jakub Kalinowski"
                  description="Zestawienia sprzedaży, aktywnych rezerwacji i zaległości z eksportem do CSV/PDF."
                />
              }
            />
            <Route
              path="/uzytkownicy"
              element={
                <PlaceholderPage
                  title="Użytkownicy i uprawnienia"
                  owner="Brajan Arendt"
                  description="Zarządzanie kontami pracowników oraz rolami w systemie."
                />
              }
            />
            <Route
              path="/panel-klienta"
              element={
                <PlaceholderPage
                  title="Panel klienta"
                  owner="Igor Mierzejek"
                  description="Widok dla kupujących i najemców: harmonogram wpłat oraz zgłaszanie usterek."
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;