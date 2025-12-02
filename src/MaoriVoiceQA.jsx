import axios from 'axios';

async function maoriTxtQA(ans) {
    let txtEng = await maoriTxtToEngTxt(ans);
    console.log('英语文本', txtEng)
    let engAns = await eeQA(txtEng)
    console.log('英语答案', engAns)
    let maoriAnsTxt = await engTxtToMaoriTxt(engAns)
    console.log('毛利答案', maoriAnsTxt)
    let maoriVoice = await maoriTTS(maoriAnsTxt)
    console.log('返回复合体', { maoriVoice, maoriAnsTxt })
    return { maoriVoice, maoriAnsTxt, engAns, txtEng };

}

async function engTxtQA(ans) {
    let engAns = await eeQA(ans)
    console.log('英语答案', engAns)
    let engVoice = await engTTS(engAns)
    console.log('返回复合体', { engVoice, engAns })
    return { engVoice, engAns };

}
async function maoriTxtToEngTxt(txtMaori) {
    const headers = {
        "Content-Type": "text/plain;charset=UTF-8"
    };
    const response = await axios.post("https://salp.massey.ac.nz/api/translate/gmien", txtMaori, { headers });
    const txtEng = response.data;
    return txtEng
}


async function eeQA(txtEng) {
    const res = await fetch('https://salp.massey.ac.nz/api/qa', { method: 'POST', body: txtEng });
    const engAns = await res.text();
    return engAns;
}


async function engTxtToMaoriTxt(engAns) {
    const headers = {
        "Content-Type": "text/plain;charset=UTF-8"
    };
    const response = await axios.post("https://salp.massey.ac.nz/api/translate/genmi", engAns, { headers });
    const txtMaori = response.data;
    return txtMaori
}

async function maoriTTS(maoriAnsTxt) {
    const url = "https://salp.massey.ac.nz/api/tts/maori";
    const response = await axios.post(url, maoriAnsTxt, {
        headers: { "Content-Type": "text/plain" },
        responseType: "blob"
    });
    return response;
}

async function engTTS(engAns) {
    const url = "https://salp.massey.ac.nz/api/tts/en";
    const response = await axios.post(url, engAns, {
        headers: { "Content-Type": "text/plain" },
        responseType: "blob"
    });
    return response;
}


export { maoriTxtQA, engTxtQA }
