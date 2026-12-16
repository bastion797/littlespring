import json,sys
L={ # English: (fr, de, zh, ja)
'/ {n} glasses':('/ {n} verres','/ {n} Gläser','/ {n} 杯','/ {n} 杯'),
'Customize Home is at the very bottom. What would you like to do?':('Personnaliser l’accueil se trouve tout en bas. Que veux-tu faire ?','„Start anpassen“ ist ganz unten. Was möchtest du tun?','“自定义首页”在最下面。你想做什么？','「ホームをカスタマイズ」はいちばん下にあります。何をしますか？'),
'Customize Home is at the very bottom.':('Personnaliser l’accueil se trouve tout en bas.','„Start anpassen“ ist ganz unten.','“自定义首页”在最下面。','「ホームをカスタマイズ」はいちばん下にあります。'),
'Hours':('Heures','Stunden','小时','時間'),'Night':('Nuit','Nacht','夜晚','夜'),'Quality':('Qualité','Qualität','质量','質'),
'Match phone':('Comme le téléphone','Wie das Handy','跟随手机','スマホに合わせる'),
'Peanuts':('Cacahuètes','Erdnüsse','花生','ピーナッツ'),'Sugar':('Sucre','Zucker','糖','砂糖'),
'{n} day left':('encore {n} jour','noch {n} Tag','还剩 {n} 天','残り{n}日'),'{n} days left':('encore {n} jours','noch {n} Tage','还剩 {n} 天','残り{n}日'),
'{n} days within {n} days':('{n} jours sur {n} jours','{n} Tage in {n} Tagen','{n} 天内完成 {n} 天','{n}日以内に{n}日'),
'{n} times within {n} days':('{n} fois en {n} jours','{n}-mal in {n} Tagen','{n} 天内 {n} 次','{n}日以内に{n}回'),
'App language':('Langue de l’appli','App-Sprache','应用语言','アプリの言語'),
'Me → Settings → Language: English, Español, Português, Français, Deutsch, 中文 or 日本語.':('Moi → Réglages → Langue : English, Español, Português, Français, Deutsch, 中文 ou 日本語.','Ich → Einstellungen → Sprache: English, Español, Português, Français, Deutsch, 中文 oder 日本語.','我 → 设置 → 语言：English、Español、Português、Français、Deutsch、中文 或 日本語。','マイページ → 設定 → 言語：English、Español、Português、Français、Deutsch、中文、日本語。'),
'Pick your language. The whole app switches right away.':('Choisis ta langue. Toute l’appli change tout de suite.','Wähl deine Sprache. Die ganze App wechselt sofort.','选择你的语言，整个应用会立即切换。','言語を選んでください。アプリ全体がすぐに切り替わります。'),
'Português':('Português','Português','Português','Português'),
'Littlespring now speaks Portuguese (Brazil). Pick Português in Settings and every page, food name, recipe and grocery item switches.':('Littlespring parle maintenant portugais (Brésil). Choisis Português dans Réglages et toutes les pages, les noms d’aliments, les recettes et la liste de courses changent.','Littlespring spricht jetzt Portugiesisch (Brasilien). Wähl Português in den Einstellungen, und alle Seiten, Lebensmittelnamen, Rezepte und die Einkaufsliste wechseln.','Littlespring 现在支持葡萄牙语（巴西）。在设置中选择 Português，所有页面、食物名称、食谱和购物清单都会切换。','Littlespringがポルトガル語（ブラジル）に対応しました。設定でPortuguêsを選ぶと、すべてのページ、食品名、レシピ、買い物リストが切り替わります。'),
'Voice logging understands Portuguese too, like “dois ovos mexidos e um café”.':('L’enregistrement vocal comprend aussi le portugais, comme « dois ovos mexidos e um café ».','Die Spracheingabe versteht auch Portugiesisch, zum Beispiel „dois ovos mexidos e um café“.','语音记录也能听懂葡萄牙语，比如“dois ovos mexidos e um café”。','音声記録もポルトガル語を理解します。たとえば「dois ovos mexidos e um café」。'),
'A few words that stayed in English in Spanish are fixed: the sleep list headings, the Match phone theme, days left in seasonal events and challenge lengths.':('Quelques mots restés en anglais en espagnol sont corrigés : les titres de la liste de sommeil, le thème Comme le téléphone, les jours restants des événements de saison et la durée des défis.','Ein paar Wörter, die auf Spanisch noch auf Englisch waren, sind korrigiert: die Überschriften der Schlafliste, das Design „Wie das Handy“, die verbleibenden Tage bei Saison-Events und die Dauer der Challenges.','修正了西班牙语中仍显示为英语的几处文字：睡眠列表标题、“跟随手机”主题、季节活动的剩余天数和挑战时长。','スペイン語で英語のままだった言葉をいくつか直しました：睡眠リストの見出し、「スマホに合わせる」テーマ、季節イベントの残り日数、チャレンジの期間。'),
'The month picker in the sleep list stays on the month you picked.':('Le choix du mois dans la liste de sommeil reste sur le mois choisi.','Die Monatsauswahl in der Schlafliste bleibt auf dem gewählten Monat.','睡眠列表中的月份选择器会停留在你选的月份。','睡眠リストの月の選択が、選んだ月のままになります。'),
}
lang=sys.argv[1];i='fr de zh ja'.split().index(lang)
p=f'tools/i18n/{lang}/done.json';d=json.load(open(p))
for k,v in L.items(): d.setdefault(k,v[i])
open(p,'w').write('{\n'+',\n'.join(json.dumps(k,ensure_ascii=False)+': '+json.dumps(d[k],ensure_ascii=False) for k in sorted(d))+'\n}\n')
print(lang,len(d))
