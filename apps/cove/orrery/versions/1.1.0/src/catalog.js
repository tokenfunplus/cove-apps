import {deepObjects} from './deep.js'
export const worlds={
  cancri:['55 Cancri e','巨蟹座 55 e','Lava world','熔岩世界','A year here lasts less than an Earth day. Look for the transition from glowing rock to dark crust. The lava patterns are imagined.','这里的一年还不到一个地球日。沿着明暗交界观察熔岩和地壳，熔岩的具体纹路为想象。'],
  cobalt:['HD 189733 b','HD 189733 b','Hot Jupiter','热木星','This blue giant has a year of only 2.2 days. Its color may come from tiny silicate particles rather than oceans. Trace the simulated storms around the equator.','这颗蓝色巨行星约 2.2 天就能公转一周。蓝色可能来自细小的硅酸盐颗粒。沿赤道观察模拟的风暴。'],
  kepler:['Kepler-16 b','开普勒 16 b','Two suns','双日世界','This gas giant circles a pair of stars every 229 days. Move sideways to watch the two stellar disks emerge from behind the planet at different angles.','这颗气态巨行星约每 229 天环绕两颗恒星一周。横向转动视角，观察两轮太阳从不同角度升起。'],
  proxima:['Proxima b','比邻星 b','Red dwarf system','红矮星系统','This planet orbits its red dwarf in 11.2 days. We know its orbit far better than its surface. Here we imagine a cold hemisphere and rugged ice fields.','这颗行星每 11.2 天绕红矮星一周。它的表面仍是谜。这里想象了一个寒冷的半球和凹凸的冰原。']
}
// Equatorial radii (km), sidereal orbits (Earth years), and sidereal days (Earth days).
// The last three numbers are illustrative scene radius, orbit radius, and start angle.
export const bodies={
  sun:[695700,0,25.38,1.39,0,0],
  mercury:[2440.53,.2408467,58.6462,.215,2.46,.38],
  venus:[6051.8,.61519726,-243.018,.309,3.32,2.81],
  earth:[6378.1366,1.0000174,.99727,.38,4.22,-2.17],
  mars:[3396.19,1.8808476,1.02596,.265,5.22,-.625],
  jupiter:[71492,11.862615,.41354,1.15,7.94,2.95],
  saturn:[60268,29.447498,.44401,.949,10.21,.202],
  uranus:[25559,84.016846,-.71833,.58,12.81,-.982],
  neptune:[24764,164.79132,.67125,.545,15.7,-2.61]
}
export const names=Object.keys(bodies)
export const objects={
  system:['Solar System','太阳系','Eight planets, one star','八颗行星，一颗恒星','Run time forward or backward. Watch Mercury complete an orbit while the outer planets barely move. Distances and sizes are compressed independently. These are illustrative positions, not a live sky map.','让时间正向或反向流动。水星绕日一周时，外侧行星几乎还停在原地。这里分别压缩了距离和大小，位置为示意，并非实时星图。'],
  sun:['Sun','太阳','Our star','恒星','The Sun powers this planetary system. Rotate to examine the surface. The fiery rim is an illustration of the corona.','太阳为整个行星系统提供能量。转动视角，观察太阳表面。边缘光芒是日冕的艺术示意。'],
  mercury:['Mercury','水星','Rocky planet','岩石行星','Look for overlapping impact craters. The innermost planet takes less than three Earth months to go around the Sun.','找找相互重叠的撞击坑。离太阳最近的行星绕日一周还用不到三个地球月。'],
  venus:['Venus','金星','Rocky planet','岩石行星','A dense cloud layer hides the surface. Venus turns in the opposite direction to Earth and takes longer to spin once than to go around the Sun.','厚厚的云层遮住了金星表面。它的自转方向与地球相反，自转一周比绕太阳一周还要久。'],
  earth:['Earth','地球','Our home','我们的家园','Follow the thin blue atmosphere to the terminator, where day meets night. The cloud cover is a composite, not current weather.','沿着蓝色的大气层找到昼夜交界的晨昏线。云层来自合成影像，不代表实时天气。'],
  mars:['Mars','火星','Rocky planet','岩石行星','Trace the contrast between the dark terrain and the rusty plains. Iron minerals give the dust its reddish color.','比较深色地形与铁锈色平原。尘土中的含铁矿物让火星呈现红色。'],
  jupiter:['Jupiter','木星','Gas giant','气态巨行星','Look for the Great Red Spot among the cloud bands. This long-lived storm turns amid jets that flow in alternating directions.','在云带之间寻找大红斑。这场长寿风暴正在流向交替的喷流之间旋转。'],
  saturn:['Saturn','土星','Gas giant','气态巨行星','Dive into the rings, then head for the blue-white moon Enceladus. Drag to look around. Hold W or S to travel along the flight path. The dark gap between the A and B rings is the Cassini Division.','点按光环飞入 A 环，在碎冰间寻找蓝白色的土卫二。拖动环顾四周，按住 W 或 S 沿航线前进或后退。留意 A 环和 B 环之间的深色间隙，那是卡西尼缝。'],
  uranus:['Uranus','天王星','Ice giant','冰巨行星','This ice giant spins almost on its side. The faint rings share the tilt of its equator.','这颗冰巨行星几乎横躺着自转。它的暗环也随着赤道倾斜。'],
  neptune:['Neptune','海王星','Ice giant','冰巨行星','The outermost planet takes nearly 165 Earth years to orbit the Sun. Its winds can race faster than the speed of sound.','最外侧的行星绕日一周需要将近 165 个地球年。它的大气中会刮起超音速的风。'],
  galaxy:['Milky Way','银河系','Galactic atlas','星系图集','Our Sun lies in the Orion Spur. Turn the galaxy edge-on to see the disk and the brighter central bulge. This is an artistic model of the barred spiral, not a photograph or a positional star catalog.','太阳位于猎户支臂。转到侧面，观察银盘和明亮的中央核球。这是棒旋星系的艺术模型，并非实拍照片或精确星表。'],
  helix:['Helix Nebula','螺旋星云','Aquarius   /   NGC 7293','宝瓶座   /   NGC 7293',
    'Fly past the white dwarf to see two tilted rings emerge from a single eye. Look for knots with tails pointing away from the star. This model uses observations from Hubble and ground telescopes. Depth is illustrative.',
    '掠过白矮星，看这只「眼睛」如何分成两个倾斜的环。细看气团，它们的尾巴都背向恒星。模型依据哈勃与地面望远镜的观测绘制，空间深度为艺术模拟。'],
  crab:['Crab Nebula','蟹状星云','Taurus   /   M1','金牛座   /   M1',
    'Follow the filaments left by a supernova seen in 1054. A rapidly spinning pulsar powers the glowing core and twin jets. The depth and motion are artistic interpretations.',
    '穿过公元 1054 年人们目睹的超新星爆发留下的气体纤维。高速自转的脉冲星为明亮的核心和两股喷流提供能量。空间深度与动态为艺术模拟。'],
  pillars:['Pillars of Creation','创生之柱','Eagle Nebula   /   M16','鹰状星云   /   M16','Switch from Hubble to Webb to see stars through the dust. Then fly between the pillars. From the side, three towers resolve into four clouds. The flight uses a 3D model from STScI with illustrative depth and color.','从哈勃的可见光切换到韦布的近红外，看看尘埃后的星光。再飞到侧面，原本的三根云柱会分成四团云。飞行采用空间望远镜科学研究所的三维模型，纵深和色彩为示意。']
}
export const stellar={
  binary:['Eclipsing binary','食双星','Two stars','双星系统','Watch the smaller star pass across its companion. From a different angle the same orbit can miss the eclipse entirely. Try viewing the pair from above.','等小恒星从伴星前方经过。从另一个角度观察，同一条轨道可能完全看不到遮挡。试试从上方俯视这对恒星。'],
  giant:['Red giant','红巨星','Stellar evolution','恒星演化','As the hydrogen in its core runs low, a star like the Sun can swell into a red giant. Move close to the limb to see the simulated gas plumes.','像太阳这样的恒星耗尽核心里的氢后，会膨胀成红巨星。拉近边缘，观察模拟的气体羽流。'],
  nova:['Supernova remnant','超新星遗迹','Expanding shell','膨胀的壳层','An exploding star hurls debris into space. Orbit the remnant to separate the filaments on the near side from those behind the hollow center.','恒星爆发时将物质抛向太空。绕到侧面，分辨哪些丝状结构在空腔前侧，哪些藏在后方。'],
  pulsar:['Pulsar','脉冲星','Neutron star','中子星','The magnetic axis tilts away from the spin axis. A beam that sweeps past an observer makes the star appear to pulse. Here the rotation is slowed down.','磁轴和自转轴之间有个夹角。当光束扫过观察者时，就会看到周期性的脉冲。这里放慢了自转。'],
  abyss:['Black hole','黑洞','Gravitational lensing','引力透镜','The upper arc shows the far side of the disk. Switch to straight rays to see what the bending of light reveals. This model uses a nonrotating black hole.','上方的亮弧来自吸积盘背面。切换为直线光路，对比光线弯曲让你看见了什么。模型采用不自转的黑洞。']
}
Object.assign(objects,{
  moon:['Moon','月球','Earth’s satellite','地球的卫星','Turn past the familiar dark plains to find the heavily cratered far side. The Moon takes just as long to spin once as it does to orbit Earth.','转过熟悉的暗色平原，寻找背面密集的撞击坑。月球自转一圈所需的时间恰好等于它绕地球一周的时间。'],
  drift:['Free flight','自由漫游','Constellations','星座','Drag to scan the sky. Hold a constellation in the center to log it. Cruise or use W A S D to fly. Select a glowing marker to explore a scene. Star patterns use Earth’s sky. Landmarks and distances are illustrative.','拖动环顾星空，让星座在视野中央停留片刻即可记录。开启巡航或用 W A S D 飞行，点亮起的地标进入奇观。星座采用地球视角，地标位置和距离为示意。']
},worlds,stellar,deepObjects)
export const nebulaFlights=['pillars','helix','crab']
export const hasPassage=id=>nebulaFlights.includes(id)
export const routes=[
  ['Solar System','太阳系',['system','sun','mercury','venus','earth','moon','mars','jupiter','saturn','uranus','neptune']],
  ['Alien worlds','系外世界',Object.keys(worlds)],
  ['Stellar extremes','极端星体',Object.keys(stellar)],
  ['Nebulae','星云之旅',[...nebulaFlights,'rho','cliffs','ring','casa']],
  ['Beyond the Milky Way','从银河到深空',['galaxy','phantom','quintet','cartwheel','smacs']]
]
export const route=routes.flatMap(r=>r[2])
export const relief=id=>hasPassage(id)||Object.hasOwn(deepObjects,id)
import {signs} from './constellation-data.js'
export const isFigure=id=>id.startsWith('shape-')
for(const sign of signs){
  objects['shape-'+sign.key]=[sign.en,sign.zh,'Stellar distances','恒星距离',
    'The sky view looks out from our Solar System. Turn sideways to reveal how far apart the stars appear in space. Distances are HYG estimates in light-years. A square-root scale compresses depth. The lines show a pattern, not physical links.',
    '从太阳系向外看，这些星连成了熟悉的图案。转到侧面，看看它们在空间里相隔多远。光年数取自 HYG 星表估算，画面按距离的平方根压缩纵深。连线只表示星座图案。']
}
