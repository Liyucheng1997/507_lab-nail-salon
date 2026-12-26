// 客人与委托。want 决定评审；say 是客人的原话
const C = {
  xiaoman: { name: '林小满', job: '花店新人', skin: { color: 0xf0c0aa }, sleeve: ['knit', '#e8e2d2'], jewel: [], pose: 'show' },
  yining: { name: '周以宁', job: '诉讼律师', skin: { color: 0xecb8a0 }, sleeve: ['suit', '#2c3440'], jewel: ['chain'], pose: 'show' },
  shenyan: { name: '沈砚', job: '古画修复师', skin: { color: 0xe4ae90, plump: .55, blushK: .4 }, sleeve: ['hanfu', '#dfe0d4', '#3d5a50'], jewel: [], pose: 'drape' },
  luyao: { name: '陆遥', job: '俱乐部 DJ', skin: { color: 0xf2c6b4 }, sleeve: ['leather', '#191a20'], jewel: ['silver'], pose: 'fan' },
  xutang: { name: '许棠', job: '准新娘', skin: { color: 0xf5cdbb }, sleeve: ['lace', '#fbf7f0'], jewel: ['pearls'], pose: 'show' },
  guifen: { name: '陈桂芬', job: '退休语文老师', skin: { color: 0xe3b094, age: 1, blushK: .5, plump: .2 }, sleeve: ['silk', '#8e1f2d'], jewel: ['jade'], pose: 'drape' },
  jiangye: { name: '江野', job: '胶片摄影师', skin: { color: 0xd6a78c, plump: .8, blushK: .4 }, sleeve: ['plain', '#33373a'], jewel: ['silver'], pose: 'drape' },
  nadia: { name: '纳迪娅', job: '海洋生物学者', skin: { color: 0x7b5646, blush: 0xa87364, blushK: .35, bed: 0xc49080, scatter: .35 }, sleeve: ['plain', '#1f6f7c'], jewel: ['chain'], pose: 'fan' },
  tangguo: { name: '唐果', job: '甜品博主', skin: { color: 0xf4c9b4 }, sleeve: ['knit', '#e9b7ba'], jewel: ['pearls'], pose: 'show' },
  qingyi: { name: '顾青衣', job: '戏曲演员', skin: { color: 0xf8d4c4 }, sleeve: ['hanfu', '#125f76', '#f4ead9'], jewel: ['jade'], pose: 'fan' },
};
const flowers = ['sakura', 'camellia', 'rose', 'daisy', 'peony', 'plum', 'lavender'];
export const ORDERS = [
  { id: 'c1', who: 'xiaoman', title: '第一次守店', bg: '#d9c3c4', room: ['#a9b9a8', '#2c5a46'], fl: ['flower', 'pearl', 'bead'], flc: ['#f4cdd5', , ,],
    say: ['明天老板娘出差，花店归我一个人管。', '我想要一手樱花。底色淡淡的粉就好，客人递花给我的时候能看见。', '别做长，我还得剪花枝呢。圆润一点的。'],
    keys: ['樱花', '淡粉', '短而圆润'], want: { shape: ['oval', 'squoval', 'almond'], ext: [0, .45], pal: ['#f4c9cf', '#f6dfdc', '#efdccb', '#f5f1ea', '#eea9b4'], any: ['sakura', 'vine'], bonus: ['leafy', 'dots', 'ombre', 'aura'], rich: [2, 9], noDark: 1 },
    love: '你看这朵，像刚从枝头掉到手上的。明天第一束花，我要用这只手来包。', ok: '挺好看的，和围裙很配。明天应该不会手抖了。', meh: '嗯……和我想的樱花不太一样。没事，戴两天我就习惯了。', gift: { m: ['camellia', 'rose'], s: ['foil'], f: ['jelly'], d: ['drop'] } },
  { id: 'c2', who: 'yining', title: '庭上不说话的手', bg: '#cbbdb2', room: ['#b3aca0', '#3a4a5c', '#9fb4cf'], fl: ['bead', 'pearl'],
    say: ['后天开庭，对方律师很会盯人。', '我要干净的裸色，法式边可以有。短，方一点，翻卷宗不能刮纸。', '亮片和钻都不要。陪审席看我的时候，应该在听我说话。'],
    keys: ['裸色', '法式', '短方', '不要钻'], want: { shape: ['squoval', 'square'], ext: [0, .32], pal: ['#e3bfae', '#d9b49c', '#efdccb', '#f5f1ea', '#b5736a'], any: ['french', 'vfrench'], bonus: ['liner'], fin: ['cream', 'jelly', 'pearl'], rich: [0, 3], noGem: 1, noDark: 1 },
    love: '分寸刚好。看得出花了心思，又挑不出一处多余。判决下来我再来找你。', ok: '可以，很得体。开庭够用了。', meh: '有点抢眼了。我那天多半会把手放在桌子下面。', gift: { m: ['bamboo'], p: ['mount', 'marble'], s: ['ink', 'vein'] } },
  { id: 'c3', who: 'shenyan', title: '指上一张宣纸', bg: '#c4cec8', room: ['#aebdb3', '#3d4f45', '#b8d2c2'], fl: ['bead', 'pearl'],
    say: ['我修画。一年里有大半年，手悬在别人的山水上面。', '想让自己的指甲也空出一张纸。月白、天青做底，落一点墨。', '有金箔更好，像补过的旧绢。不必画满，留白也是画。'],
    keys: ['水墨', '月白天青', '一点金箔', '留白'], want: { shape: ['oval', 'squoval', 'almond'], ext: [0, .5], pal: ['#dce6ea', '#f5f1ea', '#9cc4c8', '#a9c6ba', '#24302b', '#17171a', '#8d8f92'], any: ['mount', 'bamboo', 'ink'], bonus: ['foil', 'liner', 'marble'], rich: [2, 8], blank: 1 },
    love: '远山这一笔，淡得有道理。你要是哪天不想做美甲了，来我工作室。', ok: '有几分意思。墨色再松一点，就更像从纸里长出来的。', meh: '满了。画画也好，指甲也好，总得让人喘口气。', gift: { f: ['cateye', 'chrome'], m: ['moon', 'snow'], p: ['galaxy'], s: ['dust'], d: ['star', 'moon'] } },
  { id: 'c4', who: 'luyao', title: '凌晨两点的灯', bg: '#8d96ad', room: ['#7c86a0', '#2a2c56', '#9aa0ff'], fl: ['star', 'round', 'moon'], flc: ['#e6e9ee', , '#e6e9ee'],
    say: ['周五我压轴，凌晨两点上台。', '台下只看得见我推子上的手，所以给我长的，越长越好。梯形、尖的都行。', '猫眼、镜面、星星，颜色往夜里走。灯一扫过来，它得自己会动。'],
    keys: ['长甲', '猫眼或镜面', '星月', '夜色'], want: { shape: ['coffin', 'stiletto', 'almond'], ext: [.6, 1.1], pal: ['#16254a', '#1b2560', '#4b2f54', '#17171a', '#c9cfdd', '#a994cf', '#27357a'], any: ['star', 'moon', 'galaxy', 'dust'], bonus: ['round', 'chain'], fin: ['cateye', 'chrome', 'shimmer', 'aurora'], rich: [4, 20] },
    love: '我晃了一下手，光从这头跑到那头。行了，周五最后一首歌改成慢的，让他们看清楚。', ok: '够酷。上台能打。', meh: '白天看还行，可我是夜里上班的人。', gift: { m: ['lace'], f: ['shimmer'], d: ['flower', 'marquise'] } },
  { id: 'c5', who: 'xutang', title: '头纱与珍珠', bg: '#d6cfc6', room: ['#c2b8ac', '#7a6a5c', '#e8d8c4'], fl: ['flower', 'pearl', 'pearl'], flc: ['#fdf6f0', , ,],
    say: ['下个月十六号，我要戴着外婆的头纱结婚。', '头纱是手工蕾丝，边上缝着小珍珠。指甲想和它是一家人。', '白的、裸粉的，杏仁形。交换戒指那一下，照片会留一辈子。'],
    keys: ['蕾丝', '珍珠', '白与裸粉', '杏仁形'], want: { shape: ['almond', 'oval'], ext: [.3, .75], pal: ['#f5f1ea', '#f3e9e2', '#f2d8cf', '#efdccb', '#f4c9cf', '#fdfaf5'], any: ['lace', 'pearl', 'flower'], bonus: ['ombre', 'french', 'drop', 'bead', 'sakura'], rich: [4, 22], noDark: 1, needBoth: ['lace', 'pearl'] },
    love: '外婆要是在，会拉着我的手看很久。……我先不说了，妆要花。', ok: '很漂亮，和头纱很搭。谢谢你。', meh: '好看是好看，就是和头纱放在一起，像两场婚礼。', gift: { m: ['peony', 'crane'], d: ['ring', 'heart'] } },
  { id: 'c6', who: 'guifen', title: '五十年', bg: '#c9a79a', room: ['#b79a8a', '#5a1f28', '#e0888f'], fl: ['bead', 'flower'], flc: [, '#c9414f'],
    say: ['姑娘，我和老头子金婚。他说当年一眼看见的，是我手上那点凤仙花红。', '你给我做大红的，配点金。画朵茶花，牡丹也成。', '别弄尖，小孙女爱往我怀里钻，划着她可不行。'],
    keys: ['大红', '金', '茶花或牡丹', '不要尖'], want: { shape: ['oval', 'squoval', 'square'], ext: [0, .45], pal: ['#a80f2c', '#cf3a24', '#7a1026', '#f3e6d6', '#f2cd86', '#efdccb'], any: ['camellia', 'peony', 'plum'], bonus: ['foil', 'crane', 'bead', 'liner'], rich: [2, 16], must: '#a80f2c' },
    love: '哎哟，就是这个红。五十年了，他今天得再看我一眼。', ok: '喜庆，好看。回去让老头子猜花了多少钱。', meh: '姑娘手艺是好的，就是我这个年纪，压不住这个样式。', gift: { p: ['check'], m: ['snow'], d: ['chain'] } },
  { id: 'c7', who: 'jiangye', title: '暗房', bg: '#9a9c99', room: ['#8f9492', '#26292b', '#7d8890'], fl: ['bead', 'star'], flc: ['#e6e9ee', '#e6e9ee'],
    say: ['第一次来这种地方，你别笑。', '黑的，磨砂，短。银线来一根，或者留一只手指做金属的。', '花和水钻就算了。我就是想，按快门的那只手，和相机是一套。'],
    keys: ['黑与银', '磨砂', '短', '极简'], want: { shape: ['squoval', 'square', 'natural', 'oval'], ext: [0, .22], pal: ['#17171a', '#1b1b1f', '#8d8f92', '#aeb4bb', '#c9ccd4', '#e6e9ee'], any: ['liner', 'check', 'chrome'], bonus: ['star', 'dots'], rich: [0, 6], matte: 1, no: flowers, noGem: 1 },
    love: '……行。比我那台哈苏还顺手。下次带我乐队那几个来。', ok: '不错，挺利落。', meh: '有点花哨。我戴两天手套吧。', gift: { m: ['wave', 'koi'], f: ['aurora'], d: ['butterfly'] } },
  { id: 'c8', who: 'nadia', title: '两百米以下', bg: '#9dbac0', room: ['#8fb0b2', '#0f4650', '#7fd8d4'], fl: ['pearl', 'round', 'pearl'], flc: [, '#bfeaf2', '#d8f0f2'],
    say: ['我刚从科考船上下来，五十三天没见过指甲油。', '水下两百米，光会变成一种说不出名字的蓝绿色。我想把它带回岸上。', '极光、猫眼都行，要有浪。珍珠也可以，那是贝类的日记。'],
    keys: ['蓝绿', '浪花', '极光或猫眼', '珍珠'], want: { shape: ['almond', 'stiletto', 'oval', 'coffin'], ext: [.3, 1.1], pal: ['#12707f', '#7cc0c6', '#5d8fb8', '#9cc4c8', '#0e6472', '#dce6ea', '#1b6a8a'], any: ['wave', 'koi'], bonus: ['pearl', 'dust', 'butterfly', 'round', 'foil'], fin: ['aurora', 'cateye', 'pearl', 'jelly', 'shimmer'], rich: [3, 20] },
    love: '就是这个颜色。我形容了五十三天，没人听懂，你一个下午就画出来了。', ok: '很海。我把它发给船上的人看看。', meh: '这是泳池的蓝，海要再深一点、再暗一点。', gift: { p: ['tweed', 'tortoise'], m: ['cherry'], d: ['bow', 'baguette'] } },
  { id: 'c9', who: 'tangguo', title: '下午茶之约', bg: '#d5c3bd', room: ['#c9aba6', '#6b2f3a', '#f2b4bc'], fl: ['bow', 'pearl', 'heart'], flc: ['#e9b7ba', , ,],
    say: ['周六我要和喜欢了三年的人喝下午茶！', '小香风你懂吧，粗花呢那种格子。再来一颗樱桃，我的头像就是樱桃。', '蝴蝶结、珍珠、链条，你看着放。甜一点，但不许像小学生。'],
    keys: ['粗花呢', '樱桃', '蝴蝶结与链条', '粉与奶白'], want: { shape: ['square', 'squoval', 'coffin', 'oval'], ext: [.15, .65], pal: ['#efc6c6', '#f3e1dc', '#e29aa4', '#f5f1ea', '#f4c9cf', '#a80f2c', '#efdccb'], any: ['tweed', 'cherry'], bonus: ['bow', 'chain', 'pearl', 'heart', 'check'], rich: [4, 24], needBoth: ['tweed', 'cherry'] },
    love: '我现在就想举着杯子拍一百张！他要是不夸，我就当场换人。', ok: '好可爱，周六就靠它了。', meh: '唔，甜度不太够。我周六多点一份蛋糕补上。', gift: { d: ['ring'], m: [] } },
  { id: 'c10', who: 'qingyi', title: '点翠', bg: '#a7bdb6', room: ['#93b0a8', '#0f4452', '#7fd0d8'], fl: ['butterfly', 'bead', 'flower'], flc: ['#8fd3e0', , '#d25a7f'],
    say: ['封箱戏，唱《牡丹亭》。这是我最后一次扮杜丽娘。', '头面是点翠的，翠鸟那种蓝，边上走金。甲要长，水袖一翻，先看见的是指尖。', '牡丹、蝴蝶、祥云，你尽管往上放。这一晚，我不怕浓。'],
    keys: ['点翠蓝', '金', '牡丹与蝶', '长甲', '浓墨重彩'], want: { shape: ['stiletto', 'almond', 'coffin'], ext: [.55, 1.1], pal: ['#0f5f78', '#137a8c', '#12707f', '#0d5a78', '#f2cd86', '#ecd097', '#f4e7cf', '#d25a7f'], any: ['peony', 'butterfly', 'crane'], bonus: ['foil', 'liner', 'bead', 'round', 'drop', 'ring', 'flower', 'vfrench'], rich: [8, 40], must: '#12707f' },
    love: '「原来姹紫嫣红开遍」。……师傅，今晚这一句，我是唱给你听的。', ok: '台上灯一打，会很好看。多谢师傅。', meh: '素了些。杜丽娘游的是春园，不是空庭。', gift: { d: [], m: [] } },
];
// 十位客人之后的回头客委托
const RET = [
  ['xiaoman', '薰衣草到货', ['店里进了第一批薰衣草，整个屋子都是紫的。', '这回想要丁香色，画几枝薰衣草，配点叶子。还是不要太长。'], ['薰衣草', '丁香紫', '短'], { shape: ['oval', 'squoval', 'almond'], ext: [0, .45], pal: ['#cdb3c9', '#a994cf', '#f5f1ea', '#dce6ea'], any: ['lavender'], bonus: ['leafy', 'vine', 'aura'], rich: [2, 10], noDark: 1 }, '#c6bcd6'],
  ['luyao', '下雪的巡演', ['下一站是哈尔滨，零下二十六度。', '给我冰蓝和银，雪花要有，长度照旧。冷，但是要亮。'], ['雪花', '冰蓝与银', '长甲'], { shape: ['coffin', 'stiletto', 'almond'], ext: [.5, 1.1], pal: ['#dce6ea', '#9cc4c8', '#5d8fb8', '#e6e9ee', '#c9cfdd', '#f5f1ea'], any: ['snow'], bonus: ['round', 'dust', 'star'], fin: ['chrome', 'aurora', 'cateye', 'pearl', 'shimmer'], rich: [4, 22] }, '#aebfce'],
  ['yining', '胜诉以后', ['赢了。', '今天可以张扬一次。石榴红，或者玳瑁，金线也行。明天我再变回周律师。'], ['石榴红', '玳瑁', '金线'], { shape: ['almond', 'oval', 'squoval', 'square'], ext: [0, .6], pal: ['#7a1026', '#a80f2c', '#b5651d', '#f2cd86', '#efdccb'], any: ['tortoise', 'liner', 'foil'], bonus: ['bead', 'ring', 'french'], rich: [2, 14] }, '#b89a86'],
  ['guifen', '满月酒', ['小孙女添了弟弟，这周六满月酒。', '画条锦鲤，讨个好彩头。底子素净些，月白就行。'], ['锦鲤', '月白', '不要尖'], { shape: ['oval', 'squoval', 'square'], ext: [0, .45], pal: ['#dce6ea', '#f5f1ea', '#9cc4c8', '#e2542f', '#cf3a24', '#efdccb'], any: ['koi'], bonus: ['wave', 'foil', 'crane', 'bead'], rich: [1, 10] }, '#b9c8c6'],
  ['shenyan', '一枝梅', ['馆里收了一幅残梅图，只剩半枝。', '你替我把另外半枝画在指甲上吧。底色像旧绢，花要红。'], ['梅枝', '旧绢色', '一点红'], { shape: ['oval', 'squoval', 'almond'], ext: [0, .5], pal: ['#efdccb', '#f3e6d6', '#d9b49c', '#c9364a', '#a80f2c', '#f5f1ea'], any: ['plum'], bonus: ['foil', 'ink', 'liner'], rich: [1, 7], blank: 1 }, '#cfc0ab'],
  ['nadia', '带学生去看潮汐', ['下周带一群八岁的孩子去看潮汐池。', '他们喜欢亮晶晶的东西。海盐蓝、贝壳白，珍珠多放几颗，要短，我得翻石头。'], ['海盐蓝', '珍珠', '短'], { shape: ['oval', 'squoval', 'square'], ext: [0, .4], pal: ['#5d8fb8', '#9cc4c8', '#dce6ea', '#f5f1ea', '#f3dc9a'], any: ['wave', 'pearl', 'star'], bonus: ['dots', 'dust', 'bead'], rich: [3, 18] }, '#a9c3cc'],
];
const loves = { xiaoman: ['好喜欢！我把手放进花桶里拍了十几张。', '好看，谢谢你又收留我。', '嗯……下次我带张图来吧。'], luyao: ['老规矩，最后一首歌给你。', '能上台。', '差口气，灯一暗就看不见了。'], yining: ['庆功宴上，他们应该会先看见我的手。', '不错，很适合今天。', '算了，明天反正要卸。'], guifen: ['好，好！比我年轻时候那盆凤仙花还俊。', '挺好，回去给他们看看。', '姑娘，下回还是素一点。'], shenyan: ['另外半枝，原来长这样。', '接得上。', '枝断了，气也断了。'], nadia: ['孩子们会以为我的手是从潮汐池里捞出来的。', '好看，翻石头也不怕。', '海里没有这样的颜色，孩子们会问我的。'] };
RET.forEach(([who, title, say, keys, want, bg], i) => ORDERS.push({ id: 'r' + i, who, title, say, keys, want, bg, room: ORDERS.find(o => o.who === who).room, fl: ORDERS.find(o => o.who === who).fl, love: loves[who][0], ok: loves[who][1], meh: loves[who][2], back: 1, gift: {} }));
ORDERS.forEach(o => { o.c = C[o.who]; });
export const CAST = C;
// 开张时就有的材料
export const START = { f: ['cream', 'pearl'], m: ['sakura', 'daisy', 'leafy', 'star', 'heart', 'lavender', 'butterfly', 'plum'], p: ['french', 'vfrench', 'ombre', 'aura'], s: ['liner', 'vine', 'dots', 'sponge', 'erase'], d: ['round', 'pearl', 'bead'] };
