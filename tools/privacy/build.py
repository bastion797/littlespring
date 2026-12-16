#!/usr/bin/env python3
"""Builds the public privacy pages from tools/privacy/<lang>.json:
privacy.html + health-data.html (English) and privacy-<lang>.html + health-data-<lang>.html for the other languages.
Edit the English in en.json, then update the same entries in the other languages and run: python3 tools/privacy/build.py
Each JSON has "ui" (titles, notes), "privacy" and "health" (lists of [kind, text]; kind is h2, p or ul).
In text, {contact} is the contact line and {health_link} links the health data notice."""
import json, os, html

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.join(ROOT, 'tools', 'privacy')
LANGS = [('en', 'English', 'en'), ('es', 'Español', 'es'), ('pt', 'Português', 'pt-BR'), ('fr', 'Français', 'fr'),
         ('de', 'Deutsch', 'de'), ('zh', '中文（简体）', 'zh-Hans'), ('ja', '日本語', 'ja')]
CSS = ('body{font:17px/1.6 system-ui,sans-serif;max-width:720px;margin:0 auto;padding:24px 18px;color:#2a1e17;background:#fff8f2}'
       'h1{color:#C2401C;line-height:1.25}h2{margin-top:28px;font-size:1.2em}a{color:#A3360F}li{margin:6px 0}'
       '.langs{font-size:15px;margin:0 0 12px}.langs a,.langs b{margin-right:10px;white-space:nowrap}'
       '.note{background:#fdebd9;border-radius:10px;padding:10px 14px;font-size:15px}.upd{color:#6b5446;font-size:15px}'
       '@media (prefers-color-scheme:dark){body{background:#1d1612;color:#f3e6dc}h1{color:#F08A63}a{color:#F5A47F}.note{background:#3a2a20}.upd{color:#c9b3a4}}')


def fname(kind, code):
    base = 'privacy' if kind == 'privacy' else 'health-data'
    return base + ('.html' if code == 'en' else '-' + code + '.html')


def page(kind, code, tag, D):
    U = D['ui']
    title = U['privacy_title'] if kind == 'privacy' else U['health_title']
    fill = lambda s: s.replace('{contact}', U['contact_soon']).replace(
        '{health_link}', '<a href="%s">%s</a>' % (fname('health', code), html.escape(U['to_health'])))
    out = []
    for k, v in D[kind]:
        if k == 'ul':
            out.append('<ul>' + ''.join('<li>' + fill(x) + '</li>' for x in v) + '</ul>')
        else:
            out.append('<%s>%s</%s>' % (k, fill(v), k))
    langs = ' '.join(('<b>%s</b>' % n) if c == code else '<a href="%s" hreflang="%s" lang="%s">%s</a>' % (fname(kind, c), t, t, n)
                     for c, n, t in LANGS)
    note = '<p class="note">%s</p>' % U['ai_note'] if U.get('ai_note') else ''
    back = '' if kind == 'privacy' else '<p><a href="%s">%s</a></p>' % (fname('privacy', code), html.escape(U['to_privacy']))
    alts = ''.join('<link rel="alternate" hreflang="%s" href="%s">' % (t, fname(kind, c)) for c, n, t in LANGS)
    return ('<!DOCTYPE html>\n<!-- Built by tools/privacy/build.py from tools/privacy/%s.json. Edit that, not this file. -->\n'
            '<html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            '<title>%s</title>%s<style>%s</style></head>\n<body>\n<p class="langs" aria-label="%s">%s</p>\n<h1>%s</h1>\n'
            '<p class="upd">%s</p>\n%s\n%s\n%s\n</body></html>\n') % (
        code, tag, html.escape(title), alts, CSS, html.escape(U['langs']), langs, html.escape(title), html.escape(U['updated']),
        note, '\n'.join(out), back)


def main():
    en = json.load(open(os.path.join(HERE, 'en.json'), encoding='utf-8'))
    for code, name, tag in LANGS:
        D = json.load(open(os.path.join(HERE, code + '.json'), encoding='utf-8'))
        for kind in ('privacy', 'health'):
            if len(D[kind]) != len(en[kind]) or any(a[0] != b[0] or (a[0] == 'ul' and len(a[1]) != len(b[1])) for a, b in zip(D[kind], en[kind])):
                raise SystemExit('%s.json: "%s" doesn\'t have the same parts as en.json' % (code, kind))
            with open(os.path.join(ROOT, fname(kind, code)), 'w', encoding='utf-8') as f:
                f.write(page(kind, code, tag, D))
    print('privacy pages built for', ', '.join(c for c, n, t in LANGS))


if __name__ == '__main__':
    main()
