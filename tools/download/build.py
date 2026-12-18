#!/usr/bin/env python3
"""Builds the beta download page: download.html (English) and download-<lang>.html (es, pt, fr, de, zh, ja).
English and Spanish text is in this file (TEXT below); the other five are in text_more.py with the same keys.
Change the text there, then run: python3 tools/download/build.py
APK_URL and SUPPORT_EMAIL are set once at the top; an empty SUPPORT_EMAIL points people to Send feedback › Send privately."""
import os, html, json

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP_URL = 'https://bastion797.github.io/littlespring/'
APK_URL = 'https://github.com/bastion797/littlespring/releases/latest/download/Littlespring.apk'
SUPPORT_EMAIL = ''  # none: Sebastian chose Send feedback › Send privately (2026-12-16)

CSS = ('*{box-sizing:border-box}body{font:17px/1.6 system-ui,sans-serif;max-width:720px;margin:0 auto;padding:20px 18px 40px;color:#2a1e17;background:#fff8f2}'
       'h1{color:#C2401C;line-height:1.2;margin:8px 0}h2{margin:30px 0 8px;font-size:1.25em}a{color:#A3360F}li{margin:6px 0}'
       '.langs{font-size:15px;margin:0 0 8px}.langs a,.langs b{margin-right:10px}'
       '.top{display:flex;gap:16px;align-items:center}.top img{width:96px;height:auto;flex:none}'
       '.beta{display:inline-block;background:#C2401C;color:#fff;border-radius:99px;padding:1px 10px;font-size:14px;font-weight:600;vertical-align:middle}'
       '.picks{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.picks a{flex:1 1 150px;text-align:center;text-decoration:none;font-weight:600;'
       'background:#fdebd9;color:#2a1e17;border-radius:12px;padding:12px 10px;min-height:48px;display:flex;align-items:center;justify-content:center}.picks a.mine{background:#C2401C;color:#fff}'
       'section h2{margin-top:16px}section{background:#fff;border:1px solid #f0dccb;border-radius:14px;padding:4px 18px 12px;margin:16px 0}section.mine{border:2px solid #C2401C}'
       '.btn{display:inline-block;background:#C2401C;color:#fff;text-decoration:none;font-weight:700;border-radius:12px;padding:12px 20px;margin:6px 0;min-height:48px}'
       '.note{background:#fdebd9;border-radius:10px;padding:10px 14px;font-size:15px}.small{font-size:15px;color:#6b5446}'
       'footer{margin-top:34px;border-top:1px solid #f0dccb;padding-top:14px;font-size:15px;color:#6b5446}'
       '@media (prefers-color-scheme:dark){body{background:#1d1612;color:#f3e6dc}h1{color:#F08A63}a{color:#F5A47F}'
       '.picks a,.note{background:#3a2a20;color:#f3e6dc}.picks a.mine,.btn,.beta{background:#B83A18;color:#fff}'
       'section{background:#261c17;border-color:#4a3529}section.mine{border-color:#F08A63}.small,footer{color:#c9b3a4}footer{border-color:#4a3529}}')

# Highlights the visitor's own device; the page works fully without it.
JS = ("(function(){var u=navigator.userAgent,d='web';if(/Android/i.test(u))d='android';"
      "else if(/iP(hone|ad|od)/.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))d='iphone';"
      "else if(/Windows|Macintosh|Linux|CrOS/.test(u))d='computer';"
      "var s=document.getElementById(d),p=document.querySelector('.picks a[href=\"#'+d+'\"]');"
      "var f=document.querySelector('section');if(s){s.classList.add('mine');if(f&&f!==s)f.parentNode.insertBefore(s,f);}if(p){p.classList.add('mine');}"
      "var m=document.getElementById('yours');if(m&&p){m.textContent=m.getAttribute('data-t').replace('{d}',p.textContent);m.hidden=false;}})();")

TEXT = {
 'en': {
  'lang': 'en', 'name': 'English', 'file': 'download.html',
  'title': 'Try Littlespring',
  'beta': 'Beta',
  'intro': 'Littlespring is a free app for workouts, food, sleep, mood and habits, with Sprig the little plant growing as you show up. '
           'No account and no ads, and what you log stays on your own device. Thank you for trying the beta!',
  'pick': 'Pick your device',
  'yours': 'Yours is first below: {d}.',
  'picks': [('android', 'Android'), ('iphone', 'iPhone or iPad'), ('computer', 'Computer'), ('web', 'Any browser')],
  'android_h': 'Android phone or tablet',
  'android_btn': 'Download Littlespring for Android',
  'android_steps': [
    'Tap the button above on your Android phone. A file called <b>Littlespring.apk</b> downloads.',
    'Open it: tap the download notification, or find it in <b>Files › Downloads</b>.',
    'If Android says it can’t install apps from this source, tap <b>Settings</b>, turn on <b>Allow from this source</b>, then go back.',
    'Tap <b>Install</b>, then <b>Open</b>.'],
  'android_after': 'Littlespring isn’t on Google Play, so Android is extra careful with it. Google Play Protect may offer to scan it first: that’s fine, let it. '
                   'Afterwards you can turn <b>Allow from this source</b> off again. When there’s a new version, the app tells you in <b>Me › About and sharing</b>.',
  'android_extra': 'The Android app adds widgets, step counting, Health Connect, fingerprint lock and the smart alarm.',
  'iphone_h': 'iPhone or iPad',
  'iphone_lead': 'There’s no App Store version. You add Littlespring from Safari, and it then opens full screen like any other app.',
  'iphone_steps': [
    'Open <a href="{app}">{app_short}</a> in <b>Safari</b>.',
    'Tap <b>Share</b> ⬆️ (at the bottom on iPhone, at the top on iPad).',
    'Scroll down, tap <b>Add to Home Screen</b>, then <b>Add</b>.',
    'From now on, open Littlespring from its icon on your Home Screen, not from Safari.'],
  'iphone_after': 'Why the Home Screen? Safari can clear data from websites you haven’t opened for a while. The Home Screen app keeps your data safe.',
  'computer_h': 'Computer (Windows, Mac, Linux)',
  'computer_lead': 'Littlespring installs from your browser as its own app, with its own window and icon.',
  'computer_steps': [
    '<b>Chrome or Edge:</b> open <a href="{app}">{app_short}</a>, click the install icon at the right end of the address bar (a small screen with a down arrow), then <b>Install</b>. '
    'No icon? Chrome menu ⋮ › <b>Cast, save and share</b> › <b>Install page as app</b>. Edge menu … › <b>Apps</b> › <b>Install this site as an app</b>.',
    '<b>Safari on a Mac</b> (macOS Sonoma or newer): open the link, then <b>File › Add to Dock</b>.',
    '<b>Firefox</b> can’t install apps. Use Littlespring in a tab, or install it from Chrome or Edge.'],
  'web_h': 'Any browser, nothing to install',
  'web_lead': 'Littlespring also works in any up-to-date browser tab.',
  'web_btn': 'Open Littlespring',
  'data_h': 'Your data',
  'data': [
    'Everything you log stays on the device and browser you use. Each device keeps its own copy until you turn on <b>Sync with your other devices</b> (in <b>Me</b>).',
    'Make a backup now and then: <b>Me › Your data › Share backup</b>. Uninstalling the app or clearing your browser’s data erases what’s on that device.',
    'More in the <a href="privacy.html">privacy policy</a>.'],
  'issues_h': 'Known issues',
  'issues_lead': 'We already know about these, so there’s no need to report them:',
  'issues': [
    'The translations were made with AI and haven’t been checked by native speakers yet. If a line sounds wrong, use <b>Report a translation</b> in <b>Me › Settings</b>.',
    'On iPhone and iPad, Apple limits what web apps can do: no step counting, Apple Health or widgets; reminders only show while Littlespring is open; sounds stop when the screen locks. <b>Me</b> has the full list.',
    'Android may warn that the app comes from an unknown source. That’s normal for apps that aren’t on Google Play.',
    'In Brazil, Indonesia, Singapore and Thailand, newer Android phones may refuse to install apps from outside Google Play until we finish Google’s developer verification. Use the web app until then.',
    'Firefox can’t install Littlespring as an app (see Computer above).'],
  'help_h': 'Something wrong or confusing?',
  'help': 'Tell us! In the app, open <b>Help › Send feedback</b>, or tap Dewey the bookworm. Even small things help. We’ll also send two short surveys, five questions each.',
  'email': 'Or email <a href="mailto:{email}">{email}</a>.',
  'email_soon': 'Want to reach us privately? In <b>Send feedback</b>, choose <b>Send privately</b>. It isn’t public, and you can add your email if you’d like a reply.',
  'footer': [
    'Littlespring is for adults 18 and over.',
    '<b>Not a medical device.</b> Littlespring is for general wellness. It does not diagnose, treat, cure or prevent any medical condition. Talk to a doctor about medical questions.',
    'Free, with no ads and no tracking. <a href="privacy.html">Privacy policy</a> · <a href="health-data.html">Consumer health data notice</a>'],
 },
 'es': {
  'lang': 'es', 'name': 'Español', 'file': 'download-es.html',
  'title': 'Prueba Littlespring',
  'beta': 'Beta',
  'intro': 'Littlespring es una app gratuita para entrenamientos, comida, sueño, estado de ánimo y hábitos, con Sprig, una plantita que crece cuando te cuidas. '
           'Sin cuenta y sin anuncios, y lo que registras se queda en tu propio dispositivo. ¡Gracias por probar la beta!',
  'pick': 'Elige tu dispositivo',
  'yours': 'El tuyo va primero abajo: {d}.',
  'picks': [('android', 'Android'), ('iphone', 'iPhone o iPad'), ('computer', 'Computadora'), ('web', 'Cualquier navegador')],
  'android_h': 'Teléfono o tableta Android',
  'android_btn': 'Descargar Littlespring para Android',
  'android_steps': [
    'Toca el botón de arriba en tu teléfono Android. Se descarga un archivo llamado <b>Littlespring.apk</b>.',
    'Ábrelo: toca la notificación de descarga o búscalo en <b>Archivos › Descargas</b>.',
    'Si Android dice que no puede instalar apps de esta fuente, toca <b>Ajustes</b>, activa <b>Permitir de esta fuente</b> y vuelve atrás.',
    'Toca <b>Instalar</b> y luego <b>Abrir</b>.'],
  'android_after': 'Littlespring no está en Google Play, así que Android tiene más cuidado con ella. Es posible que Google Play Protect ofrezca analizarla primero: no pasa nada, déjalo. '
                   'Después puedes desactivar <b>Permitir de esta fuente</b>. Cuando haya una versión nueva, la app te avisa en <b>Yo › Acerca de y compartir</b>.',
  'android_extra': 'La app de Android añade widgets, conteo de pasos, Health Connect, bloqueo con huella y la alarma inteligente.',
  'iphone_h': 'iPhone o iPad',
  'iphone_lead': 'No hay versión en la App Store. Agregas Littlespring desde Safari y luego se abre a pantalla completa como cualquier otra app.',
  'iphone_steps': [
    'Abre <a href="{app}">{app_short}</a> en <b>Safari</b>.',
    'Toca <b>Compartir</b> ⬆️ (abajo en el iPhone, arriba en el iPad).',
    'Desliza hacia abajo, toca <b>Agregar a pantalla de inicio</b> y luego <b>Agregar</b>.',
    'Desde ahora, abre Littlespring con su ícono en la pantalla de inicio, no desde Safari.'],
  'iphone_after': '¿Por qué en la pantalla de inicio? Safari puede borrar los datos de sitios web que no abres desde hace tiempo. La app en la pantalla de inicio mantiene tus datos a salvo.',
  'computer_h': 'Computadora (Windows, Mac, Linux)',
  'computer_lead': 'Littlespring se instala desde tu navegador como una app propia, con su ventana y su ícono.',
  'computer_steps': [
    '<b>Chrome o Edge:</b> abre <a href="{app}">{app_short}</a>, haz clic en el ícono de instalar al final de la barra de direcciones (una pantallita con una flecha hacia abajo) y luego en <b>Instalar</b>. '
    '¿No ves el ícono? Menú de Chrome ⋮ › <b>Transmitir, guardar y compartir</b> › <b>Instalar página como app</b>. Menú de Edge … › <b>Aplicaciones</b> › <b>Instalar este sitio como una aplicación</b>.',
    '<b>Safari en una Mac</b> (macOS Sonoma o más reciente): abre el enlace y luego <b>Archivo › Agregar al Dock</b>.',
    '<b>Firefox</b> no puede instalar apps. Usa Littlespring en una pestaña, o instálala desde Chrome o Edge.'],
  'web_h': 'Cualquier navegador, sin instalar nada',
  'web_lead': 'Littlespring también funciona en una pestaña de cualquier navegador actualizado.',
  'web_btn': 'Abrir Littlespring',
  'data_h': 'Tus datos',
  'data': [
    'Todo lo que registras se queda en el dispositivo y el navegador que usas. Cada dispositivo guarda su propia copia hasta que activas <b>Sincronizar con tus otros dispositivos</b> (en <b>Yo</b>).',
    'Haz una copia de seguridad de vez en cuando: <b>Yo › Tus datos › Compartir copia</b>. Si desinstalas la app o borras los datos del navegador, se borra lo que hay en ese dispositivo.',
    'Más información en la <a href="privacy-es.html">política de privacidad</a>.'],
  'issues_h': 'Problemas conocidos',
  'issues_lead': 'Ya sabemos de estos, así que no hace falta reportarlos:',
  'issues': [
    'Las traducciones se hicieron con IA y todavía no las ha revisado un hablante nativo. Si una frase suena mal, usa <b>Reportar una traducción</b> en <b>Yo › Ajustes</b>.',
    'En iPhone y iPad, Apple limita lo que pueden hacer las apps web: no hay conteo de pasos, Apple Salud ni widgets; los recordatorios solo aparecen con Littlespring abierta; los sonidos se detienen al bloquear la pantalla. En <b>Yo</b> está la lista completa.',
    'Android puede avisar que la app viene de una fuente desconocida. Es normal en apps que no están en Google Play.',
    'En Brasil, Indonesia, Singapur y Tailandia, los teléfonos Android más nuevos pueden negarse a instalar apps de fuera de Google Play hasta que terminemos la verificación de desarrollador de Google. Mientras tanto, usa la app web.',
    'Firefox no puede instalar Littlespring como app (mira Computadora, arriba).'],
  'help_h': '¿Algo falla o no se entiende?',
  'help': '¡Cuéntanos! En la app, abre <b>Ayuda › Enviar comentarios</b> o toca a Dewey, el gusanito. Hasta las cosas pequeñas ayudan. También te enviaremos dos encuestas cortas, de cinco preguntas cada una.',
  'email': 'O escribe a <a href="mailto:{email}">{email}</a>.',
  'email_soon': '¿Quieres escribirnos en privado? En <b>Enviar comentarios</b>, elige <b>Enviar en privado</b>. No es público, y puedes agregar tu correo si quieres una respuesta.',
  'footer': [
    'Littlespring es para adultos de 18 años o más.',
    '<b>No es un dispositivo médico.</b> Littlespring es para el bienestar general. No diagnostica, trata, cura ni previene ninguna enfermedad. Consulta a un médico si tienes preguntas médicas.',
    'Gratis, sin anuncios ni rastreo. <a href="privacy-es.html">Política de privacidad</a> · <a href="health-data-es.html">Aviso sobre datos de salud</a>'],
 },
}


import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from text_more import MORE  # pt, fr, de, zh, ja
TEXT.update(MORE)
# On the English page, people whose browser prefers another of these languages get a link to their version.
HINT = {'es': 'Ver esta página en español', 'pt': 'Ver esta página em português', 'fr': 'Voir cette page en français',
        'de': 'Diese Seite auf Deutsch ansehen', 'zh': '查看中文版', 'ja': '日本語で見る'}
HINT_JS = ("(function(){var H=%s;var l=(navigator.languages||[navigator.language||''])[0]||'';l=l.toLowerCase().split('-')[0];"
           "var h=H[l];if(!h)return;var p=document.getElementById('langhint'),a=document.createElement('a');a.href=h[0];a.textContent=h[1];a.lang=l;"
           "p.textContent='🌐 ';p.appendChild(a);p.hidden=false;})();")


def build(code):
    T = TEXT[code]
    fill = lambda s: s.replace('{app}', APP_URL).replace('{app_short}', 'bastion797.github.io/littlespring')
    ol = lambda xs: '<ol>' + ''.join('<li>%s</li>' % fill(x) for x in xs) + '</ol>'
    ul = lambda xs: '<ul>' + ''.join('<li>%s</li>' % fill(x) for x in xs) + '</ul>'
    langs = ' '.join(('<b>%s</b>' % L['name']) if c == code else '<a href="%s" hreflang="%s" lang="%s">%s</a>' % (L['file'], L['lang'], L['lang'], L['name'])
                     for c, L in TEXT.items())
    alts = ''.join('<link rel="alternate" hreflang="%s" href="%s">' % (L['lang'], L['file']) for L in TEXT.values())
    email = (T['email'].replace('{email}', html.escape(SUPPORT_EMAIL)) if SUPPORT_EMAIL else T['email_soon'])
    hint = '<p class="note" id="langhint" hidden></p>\n' if code == 'en' else ''
    hjs = ('<script>' + HINT_JS % json.dumps({c: [TEXT[c]['file'], t] for c, t in HINT.items()}, ensure_ascii=False) + '</script>\n') if code == 'en' else ''
    picks = ''.join('<a href="#%s">%s</a>' % (i, html.escape(n)) for i, n in T['picks'])
    return f'''<!DOCTYPE html>
<!-- Built by tools/download/build.py. Edit that, not this file. -->
<html lang="{T['lang']}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(T['title'])} ({T['beta']})</title><meta name="description" content="{html.escape(T['intro'][:150])}">
<link rel="icon" href="icon-192.png">{alts}<style>{CSS}</style></head>
<body>
<p class="langs">{langs}</p>
{hint}<div class="top"><img src="img/art/sprig-wave.webp" alt="" width="96" height="147"><div><h1>{html.escape(T['title'])} <span class="beta">{T['beta']}</span></h1></div></div>
<p>{T['intro']}</p>
<h2>{T['pick']}</h2>
<nav class="picks">{picks}</nav>
<p class="small" id="yours" data-t="{html.escape(T['yours'])}" hidden></p>
<section id="android"><h2>{T['android_h']}</h2>
<p><a class="btn" href="{APK_URL}" download>⬇️ {T['android_btn']}</a></p>
{ol(T['android_steps'])}
<p class="note">{T['android_after']}</p>
<p class="small">{T['android_extra']}</p></section>
<section id="iphone"><h2>{T['iphone_h']}</h2>
<p>{T['iphone_lead']}</p>
{ol(T['iphone_steps'])}
<p class="note">{T['iphone_after']}</p></section>
<section id="computer"><h2>{T['computer_h']}</h2>
<p>{T['computer_lead']}</p>
{ul(T['computer_steps'])}</section>
<section id="web"><h2>{T['web_h']}</h2>
<p>{T['web_lead']}</p>
<p><a class="btn" href="{APP_URL}">{T['web_btn']}</a></p></section>
<h2>{T['data_h']}</h2>
{ul(T['data'])}
<h2 id="known-issues">{T['issues_h']}</h2>
<p>{T['issues_lead']}</p>
{ul(T['issues'])}
<h2>{T['help_h']}</h2>
<p>{T['help']}</p>
<p>{email}</p>
<footer>{''.join('<p>%s</p>' % x for x in T['footer'])}</footer>
<script>{JS}</script>
{hjs}</body></html>
'''


if __name__ == '__main__':
    for code, L in TEXT.items():
        with open(os.path.join(ROOT, L['file']), 'w', encoding='utf-8') as f:
            f.write(build(code))
        print('wrote', L['file'])
