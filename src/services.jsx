const basicUrl = "https://salp.massey.ac.nz"

const ROUTES = {
  Conversation_Maori:  { method: 'POST', url: `${API_BASES.conversation}/mi` },
  Conversation_English:{ method: 'POST', url: `${API_BASES.conversation}/en` },
  ASR_Maori:           { method: 'POST', url: `${basicUrl}/asrm` },
  ASR_English:         { method: 'POST', url: `${basicUrl}/asrm` },
  TTS_Maori:           { method: 'POST', url: `${API_BASES.tts}/mi` },
  TTS_English:         { method: 'POST', url: `${API_BASES.tts}/en` },
  MNT_Maori:           { method: 'POST', url: `${API_BASES.mnt}/mi` },
  MNT_English:         { method: 'POST', url: `${API_BASES.mnt}/en` },
};


async function fetchASRApi(form) {

}
