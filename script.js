const translations = {
  en: {
    navFeatures: "Features", navAbout: "About", navSupport: "Support",
    eyebrow: "Your daily mystical companion",
    heroTitle: "Discover the messages hidden in your intuition.",
    heroText: "Explore tarot, coffee cup, Katina and dream interpretations in one elegant experience.",
    googlePlay: "Get it on Google Play", explore: "Explore features",
    featuresEyebrow: "Four paths, one experience",
    featuresTitle: "Choose the reading that speaks to you.",
    tarotTitle: "Tarot", tarotText: "Reflect on your questions through symbolic cards and intuitive guidance.",
    coffeeTitle: "Coffee Cup", coffeeText: "Explore shapes and symbols inspired by the patterns in your cup.",
    katinaTitle: "Katina", katinaText: "Discover emotional themes, relationships and the energies around you.",
    dreamTitle: "Dreams", dreamText: "Look deeper into the symbols, emotions and stories within your dreams.",
    aboutEyebrow: "Designed for everyday discovery",
    aboutTitle: "A calm and inspiring space for personal reflection.",
    aboutText: "Hocus Pocus brings different interpretation styles together in a simple, multilingual mobile experience. Enjoy daily access, earn credits by watching eligible ads and continue exploring whenever inspiration finds you.",
    supportEyebrow: "Support and legal", supportTitle: "We are here when you need us.",
    supportText: "For support, privacy questions or account deletion requests, use the links below.",
    privacy: "Privacy Policy", deleteAccount: "Delete Account"
  },
  tr: {
    navFeatures: "Özellikler", navAbout: "Hakkında", navSupport: "Destek",
    eyebrow: "Günlük mistik yol arkadaşınız",
    heroTitle: "Sezgilerinizde saklı mesajları keşfedin.",
    heroText: "Tarot, kahve, Katina ve rüya yorumlarını tek ve şık bir deneyimde keşfedin.",
    googlePlay: "Google Play’den indirin", explore: "Özellikleri keşfedin",
    featuresEyebrow: "Dört yol, tek deneyim",
    featuresTitle: "Size seslenen yorum türünü seçin.",
    tarotTitle: "Tarot", tarotText: "Sorularınıza sembolik kartlar ve sezgisel rehberlik aracılığıyla farklı bir açıdan bakın.",
    coffeeTitle: "Kahve", coffeeText: "Fincanınızdaki şekil ve sembollerden ilham alan yorumları keşfedin.",
    katinaTitle: "Katina", katinaText: "Duygusal temaları, ilişkileri ve çevrenizdeki enerjileri keşfedin.",
    dreamTitle: "Rüyalar", dreamText: "Rüyalarınızdaki sembollerin, duyguların ve hikâyelerin derinine inin.",
    aboutEyebrow: "Günlük keşifler için tasarlandı",
    aboutTitle: "Kişisel düşünceleriniz için sakin ve ilham verici bir alan.",
    aboutText: "Hocus Pocus, farklı yorum türlerini sade ve çok dilli bir mobil deneyimde buluşturur. Günlük erişiminizi kullanın, uygun reklamları izleyerek kredi kazanın ve ilham geldiğinde keşfetmeye devam edin.",
    supportEyebrow: "Destek ve yasal", supportTitle: "İhtiyaç duyduğunuzda yanınızdayız.",
    supportText: "Destek, gizlilik soruları veya hesap silme talepleri için aşağıdaki bağlantıları kullanın.",
    privacy: "Gizlilik Politikası", deleteAccount: "Hesabı Sil"
  },
  hi: {
    navFeatures: "विशेषताएँ", navAbout: "हमारे बारे में", navSupport: "सहायता",
    eyebrow: "आपका दैनिक रहस्यमय साथी",
    heroTitle: "अपने अंतर्ज्ञान में छिपे संदेशों को खोजें।",
    heroText: "टैरो, कॉफी कप, कैटिना और सपनों की व्याख्या एक सुंदर अनुभव में पाएँ।",
    googlePlay: "Google Play से डाउनलोड करें", explore: "विशेषताएँ देखें",
    featuresEyebrow: "चार रास्ते, एक अनुभव",
    featuresTitle: "वह रीडिंग चुनें जो आपसे जुड़ती है।",
    tarotTitle: "टैरो", tarotText: "प्रतीकात्मक कार्ड और सहज मार्गदर्शन के माध्यम से अपने प्रश्नों पर विचार करें।",
    coffeeTitle: "कॉफी कप", coffeeText: "अपने कप के पैटर्न से प्रेरित आकृतियों और प्रतीकों को खोजें।",
    katinaTitle: "कैटिना", katinaText: "भावनात्मक विषयों, रिश्तों और अपने आसपास की ऊर्जा को समझें।",
    dreamTitle: "सपने", dreamText: "अपने सपनों के प्रतीकों, भावनाओं और कहानियों को गहराई से देखें।",
    aboutEyebrow: "रोज़मर्रा की खोज के लिए बनाया गया",
    aboutTitle: "व्यक्तिगत चिंतन के लिए एक शांत और प्रेरणादायक स्थान।",
    aboutText: "Hocus Pocus विभिन्न व्याख्या शैलियों को एक सरल, बहुभाषी मोबाइल अनुभव में जोड़ता है। दैनिक उपयोग का आनंद लें, योग्य विज्ञापन देखकर क्रेडिट कमाएँ और जब भी प्रेरणा मिले, खोज जारी रखें।",
    supportEyebrow: "सहायता और कानूनी", supportTitle: "ज़रूरत पड़ने पर हम आपके साथ हैं।",
    supportText: "सहायता, गोपनीयता या खाता हटाने के अनुरोध के लिए नीचे दिए गए लिंक का उपयोग करें।",
    privacy: "गोपनीयता नीति", deleteAccount: "खाता हटाएँ"
  }
};

const buttons = document.querySelectorAll(".lang-btn");

function setLanguage(lang) {
  const selected = translations[lang] || translations.en;
  document.documentElement.lang = lang === "hi" ? "hi" : lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (selected[key]) el.textContent = selected[key];
  });
  buttons.forEach((btn) => btn.classList.toggle("active", btn.dataset.lang === lang));
  localStorage.setItem("hocusLanguage", lang);
}

buttons.forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
});

setLanguage(localStorage.getItem("hocusLanguage") || "en");
