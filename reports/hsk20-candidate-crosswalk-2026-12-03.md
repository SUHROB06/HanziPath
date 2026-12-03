# HSK 2.0 candidate crosswalk — 2026-12-03

## Scope and safety

- Compared the read-only HSK 2.0 membership snapshot in the active Supabase project HanziPath-Test (project ref qnwdspjwecrgjucvyqew) against the HSK 2.0 catalog at commit c0270153afbc69beb0bac640c1f42f691aa7197c.
- Canonical catalog source: Marpalo HSK Vocabulary Dataset, pinned commit c24f2d32b6d03a39423eae871d3197df0df1edc8.
- Supabase data was queried with SELECT only. No writes, schema changes, status promotions, or Production operations were performed.
- This report describes the test project only. The separate Supabase project afsbtyelgwwrhxaexqna was inactive during this review and was not queried.

## Snapshot

| Metric | Result |
|---|---:|
| HSK 2.0 membership rows | 5,000 |
| Unique candidate keys | 5,000 |
| Direct legacy-key matches | 4,843 |
| Candidate keys with no direct catalog legacy-key match | 157 |
| Direct matches equal on Hanzi, pinyin, and level | 4,830 |
| Direct matches with pinyin difference | 10 |
| Direct matches with level difference | 3 |
| Unmatched rows sharing Hanzi with a catalog entry | 12 |
| Of those, same tone-stripped base pinyin | 10 |
| Unmatched rows with no same-Hanzi catalog entry | 145 |
| Candidate rows still marked unverified | 5,000 |

All 5,000 candidate membership rows remain unverified. These results are a reconciliation aid, not approval to promote any row.

## Unmatched candidate rows

The 157 rows without a direct legacyIds mapping break down by candidate level:

- HSK 1: 3
- HSK 2: 5
- HSK 3: 1
- HSK 4: 11
- HSK 5: 14
- HSK 6: 123

Categories:
- **145** rows have no same-Hanzi entry in the canonical HSK 2.0 catalog.
- **10** rows have the same Hanzi and tone-stripped base pinyin as an existing canonical entry, but a different legacy key. These may be duplicate/alternate candidate rows and need identity review.
- **2** rows share Hanzi but have a different pinyin from the catalog entry; do not merge by Hanzi alone.

| Candidate key | Hanzi | Candidate pinyin | Candidate level | Classification | Canonical same-Hanzi candidates |
|---|---|---|---:|---|---|
| review-row-00014 | 不客气 | bú kèqi | 1 | no_canonical_hanzi | — |
| review-row-00024 | 打电话 | dǎ diànhuà | 1 | no_canonical_hanzi | — |
| review-row-00120 | 没关系 | méi guānxi | 1 | no_canonical_hanzi | — |
| review-row-00351 | 过 | guo | 2 | same_hanzi_base_pinyin_tone_stripped | guò (L2; hsk20:过:guo4) |
| review-row-00454 | 为什么 | wèi shénme | 2 | no_canonical_hanzi | — |
| review-row-00583 | 得 | dé | 4 | same_hanzi_base_pinyin_tone_stripped | de (L2; hsk20:得:de5) |
| review-row-01020 | 背 | bēi | 5 | same_hanzi_base_pinyin_tone_stripped | bèi (L5; hsk20:背:bei4) |
| review-row-01051 | 不得不 | bùdébù | 4 | no_canonical_hanzi | — |
| review-row-01086 | 重 | chóng | 4 | same_hanzi_different_pinyin | zhòng (L4; hsk20:重:zhong4) |
| review-row-01115 | 打招呼 | dǎ zhāohu | 4 | no_canonical_hanzi | — |
| review-row-01419 | 开玩笑 | kāi wánxiào | 4 | no_canonical_hanzi | — |
| review-row-01468 | 俩 | liǎ | 4 | no_canonical_hanzi | — |
| review-row-01684 | 受不了 | shòubuliǎo | 4 | no_canonical_hanzi | — |
| review-row-01691 | 数 | shù | 5 | same_hanzi_base_pinyin_tone_stripped | shǔ (L5; hsk20:数:shu3) |
| review-row-02496 | 划 | huá | 5 | same_hanzi_base_pinyin_tone_stripped | huà (L5; hsk20:划:hua4) |
| review-row-02539 | 系 | jì | 5 | same_hanzi_different_pinyin | xì (L5; hsk20:系:xi4) |
| review-row-02623 | 精神 | jīngshen | 5 | same_hanzi_base_pinyin_tone_stripped | jīngshén (L5; hsk20:精神:jing1shen2) |
| review-row-03075 | 说不定 | shuōbudìng | 5 | no_canonical_hanzi | — |
| review-row-03667 | 不耐烦 | bú nàifán | 5 | no_canonical_hanzi | — |
| review-row-03690 | 布置 | bùzhì | 6 | no_canonical_hanzi | — |
| review-row-03836 | 打交道 | dǎ jiāodao | 5 | no_canonical_hanzi | — |
| review-row-04129 | 毫无 | háo wú | 6 | no_canonical_hanzi | — |
| review-row-04933 | 吐 | tǔ | 5 | same_hanzi_base_pinyin_tone_stripped | tù (L5; hsk20:吐:tu4) |
| review-row-05164 | 一帆风顺 | yìfān-fēngshùn | 6 | no_canonical_hanzi | — |
| review-row-05334 | 众所周知 | zhòngsuǒzhōuzhī | 6 | no_canonical_hanzi | — |
| review-row-05401 | 挨 | āi | 6 | same_hanzi_base_pinyin_tone_stripped | ái (L6; hsk20:挨:ai2) |
| review-row-05407 | 爱不释手 | àibúshìshǒu | 6 | no_canonical_hanzi | — |
| review-row-05488 | 半途而废 | bàntú’érfèi | 6 | no_canonical_hanzi | — |
| review-row-05506 | 饱经沧桑 | bǎojīng-cāngsāng | 6 | no_canonical_hanzi | — |
| review-row-05685 | 博大精深 | bódà-jīngshēn | 6 | no_canonical_hanzi | — |
| review-row-05740 | 不可思议 | bùkě-sīyì | 6 | no_canonical_hanzi | — |
| review-row-05749 | 不相上下 | bùxiāng-shàngxià | 6 | no_canonical_hanzi | — |
| review-row-05750 | 不言而喻 | bùyán’éryù | 6 | no_canonical_hanzi | — |
| review-row-05810 | 层出不穷 | céngchū-bùqióng | 6 | no_canonical_hanzi | — |
| review-row-05885 | 称心如意 | chènxīn-rúyì | 6 | no_canonical_hanzi | — |
| review-row-06018 | 川流不息 | chuānliú-bùxī | 6 | no_canonical_hanzi | — |
| review-row-06115 | 打喷嚏 | dǎ pēntì | 5 | no_canonical_hanzi | — |
| review-row-06145 | 大意 | dàyi | 6 | same_hanzi_base_pinyin_tone_stripped | dàyì (L6; hsk20:大意:da4yi4) |
| review-row-06184 | 当务之急 | dāngwùzhījí | 6 | no_canonical_hanzi | — |
| review-row-06213 | 得不偿失 | débùchángshī | 6 | no_canonical_hanzi | — |
| review-row-06220 | 得天独厚 | détiāndúhòu | 6 | no_canonical_hanzi | — |
| review-row-06329 | 丢三落四 | diūsān-làsì | 6 | no_canonical_hanzi | — |
| review-row-06332 | 东张西望 | dōngzhāng-xīwàng | 6 | no_canonical_hanzi | — |
| review-row-06529 | 飞禽走兽 | fēiqín-zǒushòu | 6 | no_canonical_hanzi | — |
| review-row-06544 | 废寝忘食 | fèiqǐn-wàngshí | 6 | no_canonical_hanzi | — |
| review-row-06609 | 风土人情 | fēngtǔ-rénqíng | 6 | no_canonical_hanzi | — |
| review-row-06749 | 各抒己见 | gèshū-jǐjiàn | 6 | no_canonical_hanzi | — |
| review-row-06753 | 根深蒂固 | gēnshēn-dìgù | 6 | no_canonical_hanzi | — |
| review-row-06769 | 供不应求 | gōngbúyìngqiú | 6 | no_canonical_hanzi | — |
| review-row-06918 | 归根到底 | guīgēn-dàodǐ | 6 | no_canonical_hanzi | — |
| review-row-07085 | 后顾之忧 | hòugùzhīyōu | 6 | no_canonical_hanzi | — |
| review-row-07133 | 画蛇添足 | huàshé-tiānzú | 6 | no_canonical_hanzi | — |
| review-row-07171 | 晃 | huǎng | 6 | same_hanzi_base_pinyin_tone_stripped | huàng (L6; hsk20:晃:huang4) |
| review-row-07173 | 恍然大悟 | huǎngrán-dàwù | 6 | no_canonical_hanzi | — |
| review-row-07266 | 急功近利 | jígōng-jìnlì | 6 | no_canonical_hanzi | — |
| review-row-07285 | 急于求成 | jíyú-qiúchéng | 6 | no_canonical_hanzi | — |
| review-row-07331 | 家喻户晓 | jiāyù-hùxiǎo | 6 | no_canonical_hanzi | — |
| review-row-07393 | 见多识广 | jiànduō-shíguǎng | 6 | no_canonical_hanzi | — |
| review-row-07494 | 竭尽全力 | jiéjìn-quánlì | 6 | no_canonical_hanzi | — |
| review-row-07529 | 津津有味 | jīnjīn-yǒuwèi | 6 | no_canonical_hanzi | — |
| review-row-07535 | 锦上添花 | jǐnshàng-tiānhuā | 6 | no_canonical_hanzi | — |
| review-row-07557 | 精打细算 | jīngdǎ-xìsuàn | 6 | no_canonical_hanzi | — |
| review-row-07567 | 兢兢业业 | jīngjīngyèyè | 6 | no_canonical_hanzi | — |
| review-row-07590 | 精益求精 | jīngyìqiújīng | 6 | no_canonical_hanzi | — |
| review-row-07653 | 举世瞩目 | jǔshì-zhǔmù | 6 | no_canonical_hanzi | — |
| review-row-07657 | 举足轻重 | jǔzú-qīngzhòng | 6 | no_canonical_hanzi | — |
| review-row-07661 | 聚精会神 | jùjīng-huìshén | 6 | no_canonical_hanzi | — |
| review-row-07725 | 侃侃而谈 | kǎnkǎn’értán | 6 | no_canonical_hanzi | — |
| review-row-07754 | 刻不容缓 | kèbùrónghuǎn | 6 | no_canonical_hanzi | — |
| review-row-07809 | 苦尽甘来 | kǔjìn-gānlái | 6 | no_canonical_hanzi | — |
| review-row-07885 | 狼吞虎咽 | lángtūn-hǔyàn | 6 | no_canonical_hanzi | — |
| review-row-07932 | 礼尚往来 | lǐshàngwǎnglái | 6 | no_canonical_hanzi | — |
| review-row-07934 | 理所当然 | lǐsuǒdāngrán | 6 | no_canonical_hanzi | — |
| review-row-07939 | 理直气壮 | lǐzhí-qìzhuàng | 6 | no_canonical_hanzi | — |
| review-row-07958 | 力所能及 | lìsuǒnéngjí | 6 | no_canonical_hanzi | — |
| review-row-08118 | 络绎不绝 | luòyì-bùjué | 6 | no_canonical_hanzi | — |
| review-row-08240 | 名副其实 | míngfùqíshí | 6 | no_canonical_hanzi | — |
| review-row-08274 | 莫名其妙 | mòmíngqímiào | 6 | no_canonical_hanzi | — |
| review-row-08323 | 难能可贵 | nánnéng-kěguì | 6 | no_canonical_hanzi | — |
| review-row-08326 | 南辕北辙 | nányuán-běizhé | 6 | no_canonical_hanzi | — |
| review-row-08520 | 迫不及待 | pòbùjídài | 6 | no_canonical_hanzi | — |
| review-row-08554 | 齐心协力 | qíxīn-xiélì | 6 | no_canonical_hanzi | — |
| review-row-08573 | 岂有此理 | qǐyǒucǐlǐ | 6 | no_canonical_hanzi | — |
| review-row-08605 | 千方百计 | qiānfāng-bǎijì | 6 | no_canonical_hanzi | — |
| review-row-08637 | 潜移默化 | qiányí-mòhuà | 6 | no_canonical_hanzi | — |
| review-row-08671 | 锲而不舍 | qiè’érbùshě | 6 | no_canonical_hanzi | — |
| review-row-08765 | 全力以赴 | quánlìyǐfù | 6 | no_canonical_hanzi | — |
| review-row-08798 | 热泪盈眶 | rèlèi-yíngkuàng | 6 | no_canonical_hanzi | — |
| review-row-08829 | 任重道远 | rènzhòng-dàoyuǎn | 6 | no_canonical_hanzi | — |
| review-row-08833 | 日新月异 | rìxīn-yuèyì | 6 | no_canonical_hanzi | — |
| review-row-08914 | 伤脑筋 | shāng nǎojīn | 6 | no_canonical_hanzi | — |
| review-row-08974 | 深情厚谊 | shēnqíng-hòuyì | 6 | no_canonical_hanzi | — |
| review-row-09077 | 实事求是 | shíshì-qiúshì | 6 | no_canonical_hanzi | — |
| review-row-09269 | 肆无忌惮 | sìwú-jìdàn | 6 | no_canonical_hanzi | — |
| review-row-09365 | 滔滔不绝 | tāotāo-bùjué | 6 | no_canonical_hanzi | — |
| review-row-09375 | 讨价还价 | tǎojià-huánjià | 5 | no_canonical_hanzi | — |
| review-row-09416 | 天伦之乐 | tiānlúnzhīlè | 6 | no_canonical_hanzi | — |
| review-row-09468 | 通货膨胀 | tōnghuò péngzhàng | 6 | no_canonical_hanzi | — |
| review-row-09545 | 吞吞吐吐 | tūntūntǔtǔ | 6 | no_canonical_hanzi | — |
| review-row-09622 | 微不足道 | wēibùzúdào | 6 | no_canonical_hanzi | — |
| review-row-09708 | 无动于衷 | wúdòngyúzhōng | 6 | no_canonical_hanzi | — |
| review-row-09716 | 无精打采 | wújīng-dǎcǎi | 6 | no_canonical_hanzi | — |
| review-row-09725 | 无能为力 | wúnéngwéilì | 6 | no_canonical_hanzi | — |
| review-row-09732 | 无微不至 | wúwēi-búzhì | 6 | no_canonical_hanzi | — |
| review-row-09737 | 无忧无虑 | wúyōu-wúlǜ | 6 | no_canonical_hanzi | — |
| review-row-09756 | 物美价廉 | wùměi-jiàlián | 6 | no_canonical_hanzi | — |
| review-row-09794 | 喜闻乐见 | xǐwén-lèjiàn | 6 | no_canonical_hanzi | — |
| review-row-09865 | 相辅相成 | xiāngfǔ-xiāngchéng | 6 | no_canonical_hanzi | — |
| review-row-09881 | 想方设法 | xiǎngfāng-shèfǎ | 6 | no_canonical_hanzi | — |
| review-row-09910 | 小心翼翼 | xiǎoxīn-yìyì | 6 | no_canonical_hanzi | — |
| review-row-09940 | 新陈代谢 | xīnchén-dàixiè | 6 | no_canonical_hanzi | — |
| review-row-09944 | 心甘情愿 | xīngān-qíngyuàn | 6 | no_canonical_hanzi | — |
| review-row-09962 | 欣欣向荣 | xīnxīn-xiàngróng | 6 | no_canonical_hanzi | — |
| review-row-09993 | 兴高采烈 | xìnggāo-cǎiliè | 6 | no_canonical_hanzi | — |
| review-row-10088 | 雪上加霜 | xuěshàng-jiāshuāng | 6 | no_canonical_hanzi | — |
| review-row-10101 | 循序渐进 | xúnxù-jiànjìn | 6 | no_canonical_hanzi | — |
| review-row-10109 | 鸦雀无声 | yāquè-wúshēng | 6 | no_canonical_hanzi | — |
| review-row-10230 | 一目了然 | yímù-liǎorán | 6 | no_canonical_hanzi | — |
| review-row-10259 | 一举两得 | yìjǔ-liǎngdé | 6 | no_canonical_hanzi | — |
| review-row-10274 | 一如既往 | yìrú-jìwǎng | 6 | no_canonical_hanzi | — |
| review-row-10277 | 一丝不苟 | yìsī-bùgǒu | 6 | no_canonical_hanzi | — |
| review-row-10367 | 优胜劣汰 | yōushèng-liètài | 6 | no_canonical_hanzi | — |
| review-row-10387 | 有条不紊 | yǒutiáo-bùwěn | 6 | no_canonical_hanzi | — |
| review-row-10409 | 与日俱增 | yǔrì-jùzēng | 6 | no_canonical_hanzi | — |
| review-row-10495 | 再接再厉 | zàijiē-zàilì | 6 | no_canonical_hanzi | — |
| review-row-10551 | 斩钉截铁 | zhǎndīng-jiétiě | 6 | no_canonical_hanzi | — |
| review-row-10580 | 朝气蓬勃 | zhāoqì-péngbó | 6 | no_canonical_hanzi | — |
| review-row-10651 | 争先恐后 | zhēngxiān-kǒnghòu | 6 | no_canonical_hanzi | — |
| review-row-10689 | 知足常乐 | zhīzú-chánglè | 6 | no_canonical_hanzi | — |
| review-row-10918 | 自力更生 | zìlì-gēngshēng | 6 | no_canonical_hanzi | — |
| review-row-10944 | 总而言之 | zǒng’éryánzhī | 6 | no_canonical_hanzi | — |
| review-row-11003 | 打篮球 | dǎlánqiú | 2 | no_canonical_hanzi | — |
| review-row-11008 | 面条 | miàntiáo | 2 | no_canonical_hanzi | — |
| review-row-11010 | 踢足球 | tīzúqiú | 2 | no_canonical_hanzi | — |
| review-row-11015 | 电子邮件 | diànzǐyóujiàn | 3 | no_canonical_hanzi | — |
| review-row-11029 | 百分之 | bǎifēnzhī | 4 | no_canonical_hanzi | — |
| review-row-11035 | 放暑假 | fàngshǔjià | 4 | no_canonical_hanzi | — |
| review-row-11037 | 高速公路 | gāosùgōnglù | 4 | no_canonical_hanzi | — |
| review-row-11043 | 弹钢琴 | tángāngqín | 4 | no_canonical_hanzi | — |
| review-row-11053 | 系领带 | xìlǐngdài | 5 | no_canonical_hanzi | — |
| review-row-11056 | 名胜古迹 | míngshènggǔjì | 5 | no_canonical_hanzi | — |
| review-row-11059 | 忍不住 | rěnbuzhù | 5 | no_canonical_hanzi | — |
| review-row-11065 | 拔苗助长 | bámiáozhùzhǎng | 6 | no_canonical_hanzi | — |
| review-row-11072 | 不屑一顾 | bùxièyīgù | 6 | no_canonical_hanzi | — |
| review-row-11073 | 不择手段 | bùzéshǒuduàn | 6 | no_canonical_hanzi | — |
| review-row-11079 | 打官司 | dǎguānsi | 6 | no_canonical_hanzi | — |
| review-row-11099 | 空前绝后 | kōngqiánjuéhòu | 6 | no_canonical_hanzi | — |
| review-row-11104 | 墨水儿 | mòshuǐr | 6 | no_canonical_hanzi | — |
| review-row-11106 | 纽扣儿 | niǔkòu’ér | 6 | no_canonical_hanzi | — |
| review-row-11111 | 迄今为止 | qìjīnwéizhǐ | 6 | no_canonical_hanzi | — |
| review-row-11120 | 涮火锅 | shuànhuǒguō | 6 | no_canonical_hanzi | — |
| review-row-11122 | 统筹兼顾 | tǒngchóujiāngù | 6 | no_canonical_hanzi | — |
| review-row-11125 | 无理取闹 | wúlǐqǔnào | 6 | no_canonical_hanzi | — |
| review-row-11126 | 无穷无尽 | wúqióngwújìn | 6 | no_canonical_hanzi | — |
| review-row-11132 | 兴致勃勃 | xìngzhìbóbó | 6 | no_canonical_hanzi | — |
| review-row-11133 | 悬崖峭壁 | xuányáqiàobì | 6 | no_canonical_hanzi | — |
| review-row-11134 | 烟花爆竹 | yānhuābàozhú | 6 | no_canonical_hanzi | — |

## Direct-match differences requiring review

| Candidate key | Hanzi | Candidate pinyin | Catalog pinyin | Candidate level | Catalog level | Canonical source IDs |
|---|---|---|---|---:|---:|---|
| review-row-00181 | 谁 | shéi/shuí | shéi | 1 | 1 | 1078 |
| review-row-00347 | 过 | guò | guò | 3 | 2 | 5665,5676 |
| review-row-00958 | 越 | yuè | è | 3 | 3 | 5682 |
| review-row-01147 | 等 | děng | děng | 4 | 2 | 5664,5689 |
| review-row-01818 | 血 | xiě | xuè | 5 | 5 | 2051 |
| review-row-03195 | 喂 | wèi | wèi | 6 | 1 | 5660,5843 |
| review-row-05230 | 乐器 | yuèqì | èqì | 5 | 5 | 5743 |
| review-row-05674 | 拨 | bō | bá | 6 | 6 | 5755 |
| review-row-05863 | 巢穴 | cháoxué | cháoé | 6 | 6 | 5762 |
| review-row-07674 | 倔强 | juéjiàng | éjiàng | 6 | 6 | 5786 |
| review-row-09931 | 泄露 | xièlòu | xièlù | 6 | 6 | 5482 |
| review-row-10470 | 岳母 | yuèmǔ | èmǔ | 6 | 6 | 5859 |
| review-row-10984 | 琢磨 | zuómo | zhuómó | 6 | 6 | 317 |

## Interpretation

- The 3 level differences are candidate-vs-canonical membership discrepancies for 过, 等, and 喂; they are not proof that either source is correct. Resolve against the pinned official source and documented level semantics.
- Pinyin differences need a separate review of marked pinyin and numeric pinyin. The existing source audit checks numeric pinyin, but this crosswalk surfaced visible marked-pinyin differences between the candidate snapshot and generated catalog. Several catalog spellings appear incomplete or questionable (for example, 越 → è, 乐器 → èqì, 拨 → bá); do not auto-correct from the candidate snapshot alone.
- The 145 same-Hanzi-absent rows are concentrated in HSK 6 (123 rows) and include idioms and other candidate terms. Their absence from this pinned HSK 2.0 canonical list is not by itself proof of invalidity; preserve them as unverified candidates pending source-level review.
- The 10 same-Hanzi/base-pinyin rows with a different legacy key may represent duplicate candidate identities or alternate row IDs. A key-only join misses these; Hanzi-only joining is unsafe.

## Recommended next action

Create a human-reviewed crosswalk decision for each exception, backed by source-row evidence. Keep all statuses unverified until the source and level are confirmed. Any eventual database update requires separate explicit authorization.