"""Run from repository root with .NET 10, Python, aiosmtpd and OpenSSL. No external delivery."""
from aiosmtpd.controller import Controller
from email import policy
from email.parser import BytesParser
import os
from pathlib import Path
import ssl
import subprocess
import tempfile

class Inbox:
    def __init__(self):
        self.mail = []

    async def handle_DATA(self, server, session, envelope):
        assert session.ssl and envelope.rcpt_tos == ['rental@example.invalid']
        self.mail.append(BytesParser(policy=policy.default).parsebytes(envelope.content))
        return '250 OK'

with tempfile.TemporaryDirectory() as directory:
    cert, key = [Path(directory, name) for name in ('local.crt', 'local.key')]
    subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
        '-keyout', str(key), '-out', str(cert), '-days', '1', '-subj', '/CN=localhost',
        '-addext', 'subjectAltName=IP:127.0.0.1,DNS:localhost'], check=True, stderr=subprocess.PIPE)
    tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    tls.load_cert_chain(cert, key)
    inbox = Inbox()
    controller = Controller(inbox, hostname='127.0.0.1', port=25877, tls_context=tls, require_starttls=True)
    controller.start()
    try:
        subprocess.run(['dotnet', 'tests/LH28/bin/Debug/net10.0/LH28.dll', '--smtp-local'],
            env={**os.environ, 'SSL_CERT_FILE': str(cert)}, check=True, timeout=60)
        assert len(inbox.mail) == 2
        for msg, days in zip(inbox.mail, (60, 30)):
            assert f'za {days} dni' in msg['Subject']
            body = msg.get_body().get_content()
            assert 'ID 123' in body and '31.03.2030' in body
        print('PASS SMTP STARTTLS, recipient, subjects and text (60 and 30 days)')
    finally:
        controller.stop()
