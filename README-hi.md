# dsh-phone-inbox

**फ़ोन से आने वाले अटैचमेंट को सीधे वर्कस्पेस की फ़ाइलों में बदलें—कोई नया चैनल नहीं, कोई अनावश्यक प्रतिलिपि नहीं।**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![DSH](https://img.shields.io/badge/DSH-%E2%89%A50.1.2%20%3C0.4.0-4B67B4?style=flat-square&labelColor=2B3245)](#संगतता) [![npm](https://img.shields.io/npm/v/dsh-phone-inbox?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-phone-inbox) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-phone-inbox/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-phone-inbox/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-339933?style=flat-square&labelColor=2B3245)](#संगतता) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-phone-inbox?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-phone-inbox?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-phone-inbox)

![DeepSeek Harness वेब UI में dsh-phone-inbox टूल परिणाम कार्ड](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*वास्तविक कैप्चर (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `inbox_adopt` ब्रिज द्वारा विकृत `____.csv` को `bytes`, `sha256` और `written via: node-fs` के साथ `phone-inbox/季度报表.csv` में पुनर्स्थापित करते हुए।*

## अवलोकन

`dsh-phone-inbox` DeepSeek Harness के लिए शून्य-निर्भरता वाला सत्र इनबाउंड अटैचमेंट इनबॉक्स है। यह वर्तमान सत्र में वास्तव में प्राप्त फ़ोन (WeChat ब्रिज) अटैचमेंट को सूचीबद्ध करता है, चुनी गई वस्तुओं को मांग पर वर्कस्पेस की `phone-inbox/` निर्देशिका में कॉपी करता है, और ब्रिज द्वारा विकृत मूल CJK फ़ाइल नामों (जैसे `____.csv`) को पुनर्स्थापित करता है।

## त्वरित शुरुआत

1. अपने DeepSeek Harness प्रोफ़ाइल में `dsh-phone-inbox` इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. अपने कनेक्टेड WeChat ब्रिज के माध्यम से फ़ोन से फ़ाइल भेजें, फिर वर्तमान सत्र में प्राप्त अटैचमेंट देखने के लिए `inbox_list` चलाएं।

3. चयनित अटैचमेंट को `phone-inbox/` में कॉपी करने, उसका मूल नाम पुनर्स्थापित करने तथा वर्कस्पेस-सापेक्ष पथ व `sha256` प्राप्त करने के लिए `inbox_adopt` चलाएं।

## मुख्य क्षमताएं

- **सत्र-प्रामाणिक सूचीकरण (`inbox_list`)**: डिफ़ॉल्ट रूप से सिस्टम टेम्प निर्देशिकाओं को स्कैन किए बिना केवल सक्रिय सत्र में प्राप्त अटैचमेंट पढ़ता है।
- **ऑन-डिमांड ग्रहण और CJK फ़ाइल नाम पुनर्प्राप्ति (`inbox_adopt`)**: अटैचमेंट को `phone-inbox/` में कॉपी करता है, विकृत CJK नाम पुनर्स्थापित करता है, टकराव पर `-1` / `-2` प्रत्यय जोड़ता है और बाइट आकार व `sha256` देता है।
- **द्वि-सिरा पथ नियंत्रण**: स्रोत इनबॉक्स पथ और गंतव्य वर्कस्पेस पथ दोनों को ट्रैवर्सल के विरुद्ध सत्यापित करता है।
- **संयोजनीय `phoneInbox` सेवा**: कॉन्फ़िगर करने योग्य `markers` रेगेक्स के माध्यम से `dsh-wechat` से ढीले रूप से जुड़ा हुआ और ग्रहण की गई फ़ाइलों को `dsh-data-quality` को सौंपने के लिए तैयार।

## कार्यप्रणाली

![फ़ोन ब्रिज से वर्कस्पेस तक dsh-phone-inbox डेटा प्रवाह](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox` `inbox_list` चलाने के लिए फ़ोन ब्रिज द्वारा उत्सर्जित सत्र इनबाउंड मार्कर पढ़ता है। जब `inbox_adopt` कॉल किया जाता है, तो यह `writeChannel` (`auto`, `fs`, या `node`) के माध्यम से फ़ाइल को `defaultSubdir` में लिखता है, मूल फ़ाइल नाम पुनर्स्थापित करता है, और वैकल्पिक रूप से `registerAttachment: false` से होस्ट अटैचमेंट पंजीकरण छोड़ता है।

## कमांड, टूल और UI

| प्रविष्टि | प्रकार | विवरण |
| :--- | :--- | :--- |
| `inbox_list` | मॉडल टूल | वर्तमान सत्र में प्राप्त इनबाउंड फ़ोन अटैचमेंट की सूची दिखाता है |
| `inbox_adopt` | मॉडल टूल | अटैचमेंट को `phone-inbox/` में कॉपी करता है, मूल फ़ाइल नाम पुनर्स्थापित करता है और `sha256` लौटाता है |
| `phoneInbox` | Cordis सेवा | सहयोगी प्लगइन को इनबॉक्स सूचीकरण व ग्रहण API उपलब्ध कराती है |

## कॉन्फ़िगरेशन

सभी 12 कॉन्फ़िगरेशन कुंजियों और कस्टम `markers` रेगेक्स के लिए [docs/configuration.md](docs/configuration.md) देखें।

| कुंजी | डिफ़ॉल्ट | विवरण |
| :--- | :--- | :--- |
| `enabled` | `true` | फ़ोन इनबाउंड इनबॉक्स सक्षम या अक्षम करें |
| `inboxDir` | होस्ट/ब्रिज डिफ़ॉल्ट | इनबाउंड फ़ाइलों के लिए अनुमत स्रोत निर्देशिका सीमा |
| `maxItems` | `50` | `inbox_list` द्वारा लौटाए जाने वाले अधिकतम आइटम |
| `provider` | `wechat` | इनबाउंड ब्रिज प्रदाता पहचानकर्ता |
| `allowTempdirScan` | `false` | फ़ॉलबैक टेम्प-निर्देशिका स्कैनिंग की अनुमति (डिफ़ॉल्ट रूप से बंद) |
| `defaultSubdir` | `phone-inbox` | ग्रहण की गई फ़ाइलों के लिए लक्ष्य वर्कस्पेस उप-निर्देशिका |
| `writeChannel` | `auto` | वर्कस्पेस लेखन रणनीति: `auto`, `fs`, या `node` |

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **घोषित क्षमताएं**: `fs:read`, `tools:register`; शून्य रनटाइम निर्भरताएं और शून्य नेटवर्क निकास।
- **कोई अंधाधुंध टेम्प स्कैन नहीं**: `allowTempdirScan` डिफ़ॉल्ट रूप से `false` है ताकि सत्र से असंबद्ध स्थानीय अस्थायी फ़ाइलें उजागर न हों।
- **द्वि-सिरा नियंत्रण और गैर-विनाशकारी लेखन**: इनबॉक्स या वर्कस्पेस सीमा के बाहर पढ़ने/लिखने को अस्वीकार करता है और मौजूदा फ़ाइलों को ओवरराइट करने के बजाय `-1` / `-2` प्रत्यय जोड़ता है।

## संगतता

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19 || >=24` · शून्य रनटाइम निर्भरताएं · अंतिम सत्यापन `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **4,795** (2026-10-14 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-14:2026-12-21/dsh-phone-inbox); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## एक्सटेंशन और उन्नत उपयोग

- `dsh-wechat` को बदले बिना ब्रिज संदेश प्रारूपों के अनुकूल `dsh-phone-inbox` बनाने हेतु `markers` रेगेक्स अनुकूलित करें।
- ग्रहण की गई स्प्रेडशीट को सीधे `dsh-data-quality` से जोड़ें, या जब फ़ाइल केवल डिस्क पर चाहिए तो `registerAttachment: false` पास करें।

## सामान्य प्रश्न (FAQ)

- **नई भेजी गई फ़ाइल `inbox_list` में क्यों नहीं दिख रही?** सुनिश्चित करें कि वह ब्रिज के माध्यम से वर्तमान सत्र में प्राप्त हुई हो; `allowTempdirScan` केवल तभी सक्षम करें जब आपका ब्रिज सत्र मार्कर के बिना टेम्प निर्देशिका में लिखता हो।
- **विकृत `____.csv` फ़ाइल नाम कैसे पुनर्स्थापित होते हैं?** `inbox_adopt` ब्रिज मेटाडेटा से मूल CJK फ़ाइल नाम स्वतः पुनर्प्राप्त करता है।
- **क्या एक ही फ़ाइल को दो बार ग्रहण करने से वह ओवरराइट हो जाएगी?** नहीं; टकराव पर स्वतः `-1` / `-2` प्रत्यय जुड़ जाते हैं।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-phone-inbox` PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-wechat` इनबाउंड फ़ाइलों को `dsh-data-quality` जैसे वर्कस्पेस टूल से जोड़ता है। सभी 99 प्लगइन की सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

लाइसेंस: [Apache-2.0](LICENSE)।

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-phone-inbox) · [Gitee](https://gitee.com/perrylink/dsh-phone-inbox) · [npm](https://www.npmjs.com/package/dsh-phone-inbox)
<!-- /automd:footer -->
