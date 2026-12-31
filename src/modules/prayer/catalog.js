// Fixed Buddhist and Taoist catalog; user-created ancestor tablets are stored as PRAYER spaces.
export const categories = [
  { id: 'BUDDHIST', label: '佛教' },
  { id: 'TAOIST', label: '道教' },
  { id: 'ANCESTOR', label: '先辈' }
]

export const objects = [
  { id: 'shakyamuni', category: 'BUDDHIST', name: '释迦牟尼佛', title: '南无本师释迦牟尼佛', description: '拜本师释迦牟尼佛，愿心性安定、智慧清明、诸事顺遂。', image: require('@/modules/prayer/assets/objects/shakyamuni.png') },
  { id: 'manjushri', category: 'BUDDHIST', name: '文殊菩萨', title: '南无大智文殊师利菩萨', description: '拜文殊菩萨，愿学业进步、考试顺利、思路清晰。', image: require('@/modules/prayer/assets/objects/manjushri.png') },
  { id: 'guanyin', category: 'BUDDHIST', name: '观音菩萨', title: '南无大慈大悲观世音菩萨', description: '拜观音菩萨，愿平安健康、家庭和睦、遇难呈祥。', image: require('@/modules/prayer/assets/objects/guanyin.png') },
  { id: 'samantabhadra', category: 'BUDDHIST', name: '普贤菩萨', title: '南无大行普贤菩萨', description: '拜普贤菩萨，愿事业顺利、行动有力、目标达成。', image: require('@/modules/prayer/assets/objects/samantabhadra.png') },
  { id: 'kshitigarbha', category: 'BUDDHIST', name: '地藏菩萨', title: '南无大愿地藏王菩萨', description: '拜地藏菩萨，愿先人安息、家宅安宁、内心安定。', image: require('@/modules/prayer/assets/objects/kshitigarbha.png') },
  { id: 'three-pure-ones', category: 'TAOIST', name: '三清道祖', title: '三清道祖', description: '敬奉三清道祖，祈愿清静安宁、诸事顺遂。', image: require('@/modules/prayer/assets/objects/three-pure-ones.png') },
  { id: 'jade-emperor', category: 'TAOIST', name: '玉皇大帝', title: '昊天金阙玉皇大帝', description: '敬奉玉皇大帝，祈愿平安顺遂、家宅兴旺。', image: require('@/modules/prayer/assets/objects/jade-emperor.png') },
  { id: 'wealth', category: 'TAOIST', name: '财神', title: '财神', description: '敬奉财神，祈愿事业顺利、财运亨通。', image: require('@/modules/prayer/assets/objects/wealth.png') },
  { id: 'wenchang', category: 'TAOIST', name: '文昌帝君', title: '文昌帝君', description: '敬奉文昌帝君，祈愿学业进步、考试顺利。', image: require('@/modules/prayer/assets/objects/wenchang.png') }
]

export const tablets = {
  rosewood: require('@/modules/prayer/assets/tablets/rosewood.png'),
  plain: require('@/modules/prayer/assets/tablets/plain.png'),
  carved: require('@/modules/prayer/assets/tablets/carved-rosewood.png')
}

export const offerings = {
  fruit: require('@/modules/space/components/sacrifice/worship/assets/offerings/fruit-platter.webp'),
  // 香炉、香支、烛体全部复用纪念馆祭拜页（bian-mobile）的素材
  burner: require('@/modules/space/components/sacrifice/images/generated/memorial-incense-burner.webp'),
  lamp: require('@/modules/space/components/sacrifice/images/chang_min_deng_02.png'),
  incense: require('@/modules/space/components/sacrifice/images/item_xiang_parallel_green.png'),
  candle: require('@/modules/space/components/sacrifice/images/generated/memorial-candle-tall-unlit.webp')
}

const flowerImage = require('@/modules/space/components/sacrifice/images/item_hua_01.png')

export const flowerOptions = [
  { id: 'rose', label: '玫瑰花束', image: flowerImage },
  { id: 'tulip', label: '郁金香花束', image: flowerImage },
  { id: 'sunflower', label: '向日葵花束', image: flowerImage },
  { id: 'peony', label: '牡丹花束', image: flowerImage },
  { id: 'lily', label: '百合花束', image: flowerImage },
  { id: 'gerbera', label: '非洲菊花束', image: flowerImage },
  { id: 'hydrangea', label: '绣球花束', image: flowerImage },
  { id: 'carnation', label: '康乃馨花束', image: flowerImage },
  { id: 'orchid', label: '兰花花束', image: flowerImage },
  { id: 'chrysanthemum', label: '菊花花束', image: flowerImage }
]

export const foodOfferingCategories = [
  { id: 'PASTRY', label: '糕点' },
  { id: 'DISH', label: '菜品' }
]

export const foodOfferingOptions = [
  { id: 'shoutao', category: 'PASTRY', label: '寿桃', image: require('@/modules/prayer/assets/offerings/shoutao.webp') },
  { id: 'mooncake', category: 'PASTRY', label: '月饼', image: require('@/modules/prayer/assets/offerings/mooncake.webp') },
  { id: 'osmanthus-cake', category: 'PASTRY', label: '桂花糕', image: require('@/modules/prayer/assets/offerings/osmanthus-cake.webp') },
  { id: 'mungbean-cake', category: 'PASTRY', label: '绿豆糕', image: require('@/modules/prayer/assets/offerings/mungbean-cake.webp') },
  { id: 'egg-yolk-pastry', category: 'PASTRY', label: '蛋黄酥', image: require('@/modules/prayer/assets/offerings/egg-yolk-pastry.webp') },
  { id: 'peach-crisp', category: 'PASTRY', label: '桃酥', image: require('@/modules/prayer/assets/offerings/peach-crisp.webp') },
  { id: 'sesame-ball', category: 'PASTRY', label: '芝麻球', image: require('@/modules/prayer/assets/offerings/sesame-ball.webp') },
  { id: 'red-bean-pastry', category: 'PASTRY', label: '豆沙酥', image: require('@/modules/prayer/assets/offerings/red-bean-pastry.webp') },
  { id: 'nian-gao', category: 'PASTRY', label: '年糕', image: require('@/modules/prayer/assets/offerings/nian-gao.webp') },
  { id: 'fa-gao', category: 'PASTRY', label: '发糕', image: require('@/modules/prayer/assets/offerings/fa-gao.webp') },
  { id: 'luohan-zhai', category: 'DISH', label: '罗汉斋', image: require('@/modules/prayer/assets/offerings/luohan-zhai.webp') },
  { id: 'braised-tofu', category: 'DISH', label: '香菇烧豆腐', image: require('@/modules/prayer/assets/offerings/braised-tofu.webp') },
  { id: 'bok-choy-mushrooms', category: 'DISH', label: '香菇菜心', image: require('@/modules/prayer/assets/offerings/bok-choy-mushrooms.webp') },
  { id: 'vegetable-dumplings', category: 'DISH', label: '素蒸饺', image: require('@/modules/prayer/assets/offerings/vegetable-dumplings.webp') },
  { id: 'longevity-noodles', category: 'DISH', label: '素长寿面', image: require('@/modules/prayer/assets/offerings/longevity-noodles.webp') },
  { id: 'steamed-pumpkin', category: 'DISH', label: '清蒸南瓜', image: require('@/modules/prayer/assets/offerings/steamed-pumpkin.webp') },
  { id: 'lotus-root-stir-fry', category: 'DISH', label: '清炒莲藕', image: require('@/modules/prayer/assets/offerings/lotus-root-stir-fry.webp') },
  { id: 'multigrain-rice', category: 'DISH', label: '五谷杂粮饭', image: require('@/modules/prayer/assets/offerings/multigrain-rice.webp') },
  { id: 'vegetarian-spring-rolls', category: 'DISH', label: '素春卷', image: require('@/modules/prayer/assets/offerings/vegetarian-spring-rolls.webp') },
  { id: 'garlic-broccoli', category: 'DISH', label: '清炒西兰花', image: require('@/modules/prayer/assets/offerings/stir-fried-broccoli.webp') }
]

export function objectForSpace (space) {
  if (!space) return null
  return objects.find(item => item.id === space.catalogId) || {
    id: space.id,
    category: 'ANCESTOR',
    name: space.name,
    title: space.name,
    description: '为先辈供奉，寄托思念与祝福。',
    image: tablets[space.plaqueStyleId] || tablets.rosewood
  }
}
