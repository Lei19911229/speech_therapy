// ==========================
// Initial Messages Map
// ==========================

export const initialMessagesMap = {
  // 毛利语对话
  Conversation_Maori: [
    {
      type: 'system',
      content: { text: 'Nau mai ki te kōrero Māori — ka āwhina ahau i a koe!' },
    },
    {
      type: 'text',
      content: { text: 'Kia ora! He pēhea tō āhua i tēnei rā?' },
      user: {
        avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
      },
    },
  ],

  // 毛利语 ASR
  ASR_Maori: [
    {
      type: 'system',
      content: { text: 'Māori ASR — Te pūnaha mō te hopu reo aunoa.' },
    },
    {
      type: 'text',
      content: { text: 'Kōrerohia tētahi rerenga kōrero kia whakamātau ai te pūnaha ASR Māori.' },
      user: {
        avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
      },
    },
  ],

  // 毛利语 TTS
  TTS_Maori: [
    {
      type: 'system',
      content: { text: 'Māori TTS — Whakarongo ki Te Reo Māori mai i te rorohiko.' },
    },
    {
      type: 'text',
      content: { text: 'Tāurua he rerenga kōrero kia whakaputaina ai e te pūnaha TTS Māori.' },
      user: {
        avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
      },
    },
  ],

  // 毛利语机器翻译
  MNT_Maori: [
    {
      type: 'system',
      content: { text: 'Māori Machine Translation — Whakawhiti reo Māori ki te reo Pākehā.' },
    },
    {
      type: 'text',
      content: { text: 'Tāurua tō rerenga kōrero Māori kia whakamāoritia ki te reo Ingarihi.' },
      user: {
        avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
      },
    },
  ],

  // 英语对话
  Conversation_English: [
    {
      type: 'system',
      content: { text: 'Welcome to your English conversational assistant.' },
    },
    {
      type: 'text',
      content: { text: 'Hello there! How are you feeling today?' },
      user: {
        avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
      },
    },
  ],

  // 英语 ASR
  ASR_English: [
    {
      type: 'system',
      content: { text: 'English ASR — Automatic Speech Recognition system ready.' },
    },
    {
      type: 'text',
      content: { text: 'Please speak a sentence to test English speech recognition.' },
      user: {
        avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
      },
    },
  ],

  // 英语 TTS
  TTS_English: [
    {
      type: 'system',
      content: { text: 'English TTS — Text-to-Speech system ready to generate voice output.' },
    },
    {
      type: 'text',
      content: { text: 'Type any sentence and I will read it aloud for you.' },
      user: {
        avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
      },
    },
  ],

  // 英语机器翻译
  MNT_English: [
    {
      type: 'system',
      content: { text: 'English Machine Translation — Translate English into Māori.' },
    },
    {
      type: 'text',
      content: { text: 'Enter an English sentence to be translated.' },
      user: {
        avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
      },
    },
  ],
};
