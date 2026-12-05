#!/usr/bin/env python3
"""Spanish names for the recipe families that follow a fixed pattern
("Cajun shrimp bowls with brown rice", "Pesto tofu rigatoni"...).
Writes tools/i18n/food/es/full-tpl.tsv and lists what it couldn't match."""
import json, re, os
D = os.path.dirname(os.path.abspath(__file__))
K = json.load(open(D + '/keys.json'))['full']
P = {'chicken thigh': 'muslo de pollo', 'chicken': 'pollo', 'turkey': 'pavo', 'beef': 'res', 'steak': 'bistec', 'pork': 'cerdo',
     'salmon': 'salmón', 'shrimp': 'camarones', 'tofu': 'tofu', 'tempeh': 'tempeh', 'chickpea': 'garbanzos', 'egg': 'huevo',
     'lentil': 'lentejas', 'black bean': 'frijoles negros', 'cod': 'bacalao'}
PR = '|'.join(sorted(P, key=len, reverse=True))
BASE = {'brown rice': 'arroz integral', 'jasmine rice': 'arroz jazmín', 'cauliflower rice': 'arroz de coliflor', 'quinoa': 'quinoa', 'farro': 'farro'}
# bowl styles: (adjective after "Bowls", or flavour after the protein)
BS = {'Teriyaki': ('', 'teriyaki'), 'Burrito': ('de burrito', ''), 'Greek': ('griegos', ''), 'Thai peanut': ('tailandeses', 'al maní'),
      'Korean': ('coreanos', ''), 'BBQ': ('', 'BBQ'), 'Pesto': ('', 'al pesto'), 'Coconut curry': ('', 'al curry de coco'),
      'Mediterranean': ('mediterráneos', ''), 'Honey garlic': ('', 'al ajo y miel'), 'Lemon herb': ('', 'al limón y hierbas'),
      'Chipotle': ('', 'al chipotle'), 'Cajun': ('', 'cajún'), 'Sesame ginger': ('', 'al sésamo y jengibre'), 'Harissa': ('', 'a la harissa')}
SAL_ADJ = {'griegos': 'griega', 'tailandeses': 'tailandesa', 'coreanos': 'coreana', 'mediterráneos': 'mediterránea'}
TACO = {'Street-style': ('callejeros', ''), 'Chipotle slaw': ('', 'con ensalada de col al chipotle'), 'Mango salsa': ('', 'con salsa de mango'),
        'Baja': ('', 'estilo Baja'), 'Al pastor-style': ('', 'al pastor'), 'Korean': ('coreanos', ''), 'Avocado crema': ('', 'con crema de aguacate')}
SHAPE = {'penne': 'Penne', 'spaghetti': 'Espagueti', 'rotini': 'Rotini', 'linguine': 'Linguine', 'rigatoni': 'Rigatoni', 'orzo': 'Orzo',
         'fusilli': 'Fusilli', 'farfalle': 'Farfalle'}
PASTA = {'Marinara': 'a la marinara', 'Pesto': 'al pesto', 'Lemon garlic': 'al limón y ajo', 'Creamy tomato': 'en salsa cremosa de tomate',
         'Spicy arrabbiata': 'a la arrabbiata picante', 'Lighter Alfredo': 'en salsa Alfredo ligera', 'Puttanesca': 'a la puttanesca',
         'Lighter vodka sauce': 'en salsa ligera de vodka', 'Roasted red pepper': 'en salsa de pimiento rojo asado',
         'Garlic spinach and white bean': 'con ajo, espinaca y frijoles blancos'}
SP = {'Lemon herb': 'al limón y hierbas', 'Smoked paprika': 'al pimentón ahumado', 'Garlic parmesan': 'al ajo y parmesano',
      'Italian': 'a la italiana', 'Cajun': 'cajún', 'Honey mustard': 'a la miel y mostaza'}
VEG = {'broccoli and sweet potato': 'brócoli y camote', 'Brussels sprouts and butternut squash': 'coles de Bruselas y calabaza',
       'peppers and onions': 'pimientos y cebolla', 'green beans and potatoes': 'ejotes y papas', 'zucchini and tomatoes': 'calabacita y tomates',
       'cauliflower and carrots': 'coliflor y zanahorias'}
SF = {'Garlic': 'al ajo', 'Sweet chili': 'con chile dulce', 'Black pepper': 'a la pimienta negra', 'Kung pao': 'kung pao',
      'Cashew': 'con nueces de la India', 'Szechuan': 'estilo Sichuan', 'Ginger scallion': 'con jengibre y cebollín', 'Lighter orange': 'a la naranja ligero'}
SOUP = {'vegetable soup': 'Sopa de verduras con {p}', 'tortilla soup': 'Sopa de tortilla con {p}', 'white bean and kale soup': 'Sopa de frijoles blancos y kale con {p}',
        'coconut curry soup': 'Sopa de curry de coco con {p}', 'miso ginger noodle soup': 'Sopa de fideos al miso y jengibre con {p}',
        'tomato and pepper soup': 'Sopa de tomate y pimiento con {p}', 'lemon orzo soup': 'Sopa de orzo al limón con {p}', 'chili': 'Chili de {p}'}
SAL = {'Lighter Caesar salad': 'Ensalada César ligera', 'Cobb salad': 'Ensalada Cobb', 'Greek salad': 'Ensalada griega', 'Southwest salad': 'Ensalada del suroeste',
       'Asian sesame salad': 'Ensalada asiática de sésamo', 'Spinach strawberry salad': 'Ensalada de espinaca y fresa', 'Kale apple salad': 'Ensalada de kale y manzana',
       'Harvest salad': 'Ensalada de otoño'}
WRAP = {'club wraps': 'Wraps club de {p}', 'hummus veggie wraps': 'Wraps de {p} con hummus y verduras', 'ranch wraps': 'Wraps ranch de {p}',
        'Greek pitas': 'Pitas griegas de {p}', 'pesto sandwiches': 'Sándwiches de {p} al pesto', 'lettuce wraps': 'Tacos de lechuga con {p}'}
FR = {'Blueberry': 'arándanos', 'Banana': 'plátano', 'Apple cinnamon': 'manzana y canela', 'Strawberry': 'fresa', 'Peach': 'durazno', 'Raspberry': 'frambuesa',
      'Cherry': 'cereza', 'Mango': 'mango', 'Pumpkin spice': 'especias de calabaza', 'Pear ginger': 'pera y jengibre'}
ADD = {'peanut butter': 'crema de maní', 'almond': 'almendras', 'Greek yogurt': 'yogur griego', 'protein': 'proteína', 'walnut': 'nueces', 'chia': 'chía'}
SH = {'Mixed berry': 'de frutos rojos', 'Tropical': 'tropical', 'Peanut butter banana': 'de crema de maní y plátano', 'Chocolate cherry': 'de chocolate y cereza',
      'Green': 'verde', 'Strawberry banana': 'de fresa y plátano', 'Peach pie': 'de pay de durazno', 'Mocha': 'de moca', 'Blueberry muffin': 'de muffin de arándanos',
      'Pumpkin pie': 'de pay de calabaza'}
SHK = {'protein shake': ('Batido de proteína', ''), 'yogurt smoothie': ('Licuado', 'con yogur'), 'soy smoothie': ('Licuado', 'con leche de soya'), 'kefir smoothie': ('Licuado', 'con kéfir')}
OM = {'Spinach feta': 'espinaca y feta', 'Denver': 'estilo Denver', 'Mushroom Swiss': 'champiñones y queso suizo', 'Caprese': 'caprese', 'Garden veggie': 'verduras',
      'Chicken sausage and pepper': 'salchicha de pollo y pimiento', 'Smoked salmon dill': 'salmón ahumado y eneldo', 'Broccoli cheddar': 'brócoli y cheddar',
      'Southwest': 'estilo suroeste', 'Kale and goat cheese': 'kale y queso de cabra', 'Turkey bacon and tomato': 'tocino de pavo y tomate', 'Asparagus and parmesan': 'espárragos y parmesano'}
PF = {'Berry': 'frutos rojos', 'Tropical': 'frutas tropicales', 'Apple pie': 'pay de manzana', 'PB&J': 'crema de maní y mermelada', 'Chocolate cherry': 'chocolate y cereza',
      'Lemon blueberry': 'limón y arándanos', 'Banana nut': 'plátano y nueces', 'Peach cobbler': 'cobbler de durazno'}
MUF = {'blueberry': 'arándanos', 'chocolate chip': 'chispas de chocolate', 'banana nut': 'plátano y nueces', 'lemon poppy seed': 'limón y semillas de amapola',
       'cinnamon crumb': 'canela con streusel', 'pumpkin spice': 'especias de calabaza', 'double chocolate': 'doble chocolate', 'apple cinnamon': 'manzana y canela'}

def opt(alts): return '|'.join(re.escape(a) for a in sorted(alts, key=len, reverse=True))
def tr(n):
    m = re.fullmatch(f'({opt(BS)}) ({PR}) (salad |noodle )?bowls(?: with ({opt(BASE)}))?', n) or re.fullmatch(f'({opt(BS)}) ({PR}) and sweet potato bowls()()', n)
    if m:
        s, p, kind, b = m.groups(); pre, post = BS[s]; pe = P[p]
        if n.endswith('and sweet potato bowls'): return f'Bowls {pre + " " if pre else ""}de {pe} {post + " " if post else ""}con camote'.replace('  ', ' ')
        if kind == 'salad ':
            adj = SAL_ADJ.get(pre, pre)
            return f'Bowls de ensalada {adj + " " if adj and adj != "de burrito" else ""}con {pe}{" " + post if post else ""}'.replace('ensalada de burrito', 'ensalada').replace('  ', ' ') if pre != 'de burrito' else f'Bowls de ensalada estilo burrito con {pe}'
        if kind == 'noodle ': return f'Bowls {pre + " " if pre else ""}de fideos con {pe}{" " + post if post else ""}'
        j = ' y ' if post.startswith('con ') else ' con '
        return f'Bowls {pre + " " if pre else ""}de {pe}{" " + post if post else ""}{j}{BASE[b]}'
    m = re.fullmatch(f'({opt(TACO)}) ({PR}) tacos', n)
    if m: pre, post = TACO[m[1]]; return f'Tacos {pre + " " if pre else ""}de {P[m[2]]}{" " + post if post else ""}'
    m = re.fullmatch(f'({opt(PASTA)}) ({PR}) ({opt(SHAPE)})', n)
    if m:
        st = PASTA[m[1]]
        if st.startswith('con '): return f'{SHAPE[m[3]]} con {P[m[2]]}, {st[4:]}'.replace(', ajo, espinaca y', ', ajo, espinaca y')
        return f'{SHAPE[m[3]]} {st} con {P[m[2]]}'
    m = re.fullmatch(f'({opt(SP)}) sheet-pan ({PR}) with ({opt(VEG)})', n)
    if m: p = P[m[2]]; return f'{p[0].upper() + p[1:]} {SP[m[1]]} a la bandeja con {VEG[m[3]]}'
    m = re.fullmatch(f'({opt(SF)}) ({PR}) stir-fry', n)
    if m: return f'Salteado de {P[m[2]]} {SF[m[1]]}'
    m = re.fullmatch(f'({PR}) ({opt(SOUP)})', n, re.I)
    if m: return SOUP[m[2]].format(p=P[m[1].lower()])
    m = re.fullmatch(f'({opt(SAL)}) with ({PR})', n)
    if m: return f'{SAL[m[1]]} con {P[m[2]]}'
    m = re.fullmatch(f'({PR}) ({opt(WRAP)})', n, re.I)
    if m: return WRAP[m[2]].format(p=P[m[1].lower()])
    m = re.fullmatch(f'({opt(FR)}) ({opt(ADD)}) (overnight oats|oatmeal)', n)
    if m: return f'{"Avena remojada" if m[3] == "overnight oats" else "Avena"} de {FR[m[1]]} con {ADD[m[2]]}'
    m = re.fullmatch(f'({opt(SH)}) ({opt(SHK)})', n)
    if m: a, b = SHK[m[2]]; return f'{a} {SH[m[1]]}{" " + b if b else ""}'
    m = re.fullmatch(f'({opt(OM)}) (omelet|egg scramble|egg muffins)', n)
    if m:
        f = OM[m[1]]; w = 'de ' + f if not f.startswith('estilo') and f != 'caprese' else f
        if m[2] == 'omelet': return f'Omelet {w}'
        if m[2] == 'egg scramble': return f'Huevos revueltos {"con " + f if not f.startswith("estilo") and f != "caprese" else f}'
        return f'Muffins de huevo {"con " + f if not f.startswith("estilo") and f != "caprese" else f}'
    m = re.fullmatch(f'({opt(PF)}) yogurt (parfait|chia bowl)', n)
    if m: return ('Parfait de yogur' if m[2] == 'parfait' else 'Bowl de yogur y chía') + ' con ' + PF[m[1]]
    m = re.fullmatch(f'Bakery-style ({opt(MUF)}) muffins', n)
    if m: return f'Muffins de {MUF[m[1]]} estilo panadería'
    return None

if __name__ == '__main__':
    done = json.load(open(D + '/../es/done.json'))
    out, miss = [], []
    for i, n in enumerate(K):
        if n in done: continue
        t = tr(n)
        if t: out.append(f'{i}\t{t}')
        elif i > 512: miss.append(f'{i}:{n}')
    os.makedirs(D + '/es', exist_ok=True)
    open(D + '/es/full-tpl.tsv', 'w').write('\n'.join(out) + '\n')
    print(len(out), 'templated; left after 512:', len(miss))
    print('|'.join(miss))
