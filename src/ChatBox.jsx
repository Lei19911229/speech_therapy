import React, { useRef, useState, useEffect } from 'react';
// 引入组件
import Chat, { Bubble, useMessages, Typing, TypingBubble } from '@chatui/core'
// 引入样式
import '@chatui/core/dist/index.css';
import axios from 'axios';

import renderMessageContent from './MessageRenderer';
import audioBufferToWavBlob from './AudioBufferToWavBlob'

import { maoriTxtQA, engTxtQA } from './MaoriVoiceQA'


import { initialMessagesMap } from './initialMessagesMap';

const avatar = 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg'

// const initialMessages = [
//     {
//         type: 'system',
//         content: { text: '老年陪伴专属语言护理 为您服务' },
//     },
//     {
//         type: 'text',
//         content: { text: '我是您的专属智能助理。你好呀，今天感觉怎么样？' },
//         user: {
//             avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
//         },
//     },
//     {
//         type: 'audio',
//         content: { text: '我是您的专属智能助理。你好呀，今天感觉怎么样？' },
//         user: {
//             avatar: 'https://gw.alicdn.com/imgextra/i2/O1CN01fPEB9P1ylYWgaDuVR_!!6000000006619-0-tps-132-132.jpg',
//         },
//     },
// ];

const defaultQuickRepliesMap = {
    Maori: [
        { name: 'Kia ora!', isHighlight: true },
        { name: 'He rā ātaahua tēnei.', isHighlight: true },
        { name: 'Kōrero mai i tētahi katakata, tēnā koa.', isHighlight: true },
        { name: 'Tēnā koa, whakamārama mai mō Aotearoa.', isHighlight: true },
        {
            icon: 'volume-circle',
            name: 'He tino harikoa ahau i tēnei rā!',
            isHighlight: true,
        },
        {
            icon: 'volume-circle',
            name: 'He aha te tae o te rā?',
            isHighlight: true,
        },
        {
            icon: 'volume-circle',
            name: 'Kōrero mai ki ahau tētahi mea whakamere.',
            isHighlight: true,
        },
    ],
    English: [
        { name: 'Hello!', isHighlight: true },
        { name: 'The weather is nice today.', isHighlight: true },
        { name: 'Tell me a joke, please.', isHighlight: true },
        { name: 'Please tell me about New Zealand.', isHighlight: true },
    ],
};




//dev api
async function callBigModel(text, key) {
    let url = "https://salp.massey.ac.nz/api/translate/gmien";
    const headers = {
        "Content-Type": "text/plain;charset=UTF-8"
    };
    let response;
    console.log(key)

    switch (key) {
        case 'MNT_Maori':
            url = "https://salp.massey.ac.nz/api/translate/gmien";
            try {
                const response = await axios.post(url, text, { headers });
                console.log("✅ 响应结果：");
                console.log(response.data);
                return response.data
            } catch (error) {
                console.error("❌ 请求出错：", error.response ? error.response.data : error.message);
            }
            break;

        case 'MNT_English':
            url = "https://salp.massey.ac.nz/api/translate/genmi";
            try {
                const response = await axios.post(url, text, { headers });
                console.log("✅ 响应结果：");
                console.log(response.data);
                return response.data
            } catch (error) {
                console.error("❌ 请求出错：", error.response ? error.response.data : error.message);
            }
            break;

        case 'TTS_Maori':
            url = "https://salp.massey.ac.nz/api/tts/maori";
            response = await axios.post(url, text, {
                headers: { "Content-Type": "text/plain" },
                responseType: "blob"
            });

            // 将 blob 转成可播放的 URL
            console.log(response)
            return response;
            break;

        case 'TTS_English':
            url = "https://salp.massey.ac.nz/api/tts/en";
            response = await axios.post(url, text, {
                headers: { "Content-Type": "text/plain" },
                responseType: "blob"
            });

            // 将 blob 转成可播放的 URL
            console.log(response)
            return response;
            break;

        //MaoriQA
        case 'Conversation_Maori':
            let { maoriVoice, maoriAnsTxt, engAns } = await maoriTxtQA(text)
            return { maoriVoice, maoriAnsTxt, engAns }
            break;

        //EnglishQA
        case 'Conversation_English':
            return await engTxtQA(text)
            break;

        default:
            break;
    }

}


// ChatBox.js
// async function callBigModel(text, key) {
//     try {
//         const res = await fetch("/api/chat", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ text }),
//         });

//         const data = await res.json();
//         console.log("✅ 响应结果：", data);
//         return data;
//     } catch (err) {
//         console.error("❌ 请求错误：", err);
//         return null;
//     }
// }



const ChatBox = ({ isDesktopSidebar, selectedKey, showAvatar, showLamAvatar, onAvatarVideoReady, onAvatatLamReady }) => {

    const { messages, appendMsg, updateMsg, deleteMsg, resetList } = useMessages([])
    const typingIdRef = useRef(null)   // 保存“打字中”消息的 id
    const idRefForAudioInput = useRef(null)   // 保存“打字中”消息的 id

    // 录音相关
    const mediaRecorderRef = useRef(null);
    const mediaStreamRef = useRef(null);
    const chunksRef = useRef([]);
    const [isRecording, setIsRecording] = useState(false);


    // 1) ref 保存最新的 selectedKey
    const selectedKeyRef = useRef(selectedKey);

    // 2) 每次 selectedKey 变化时，同步到 ref
    useEffect(() => {
        selectedKeyRef.current = selectedKey;
    }, [selectedKey]);

    useEffect(() => {
        const footer = document.querySelector('.ChatFooter');
        const composer = document.querySelector('.Composer');

        if (!footer || !composer) return;

        // 计算高度
        const updatePosition = () => {
            const composerHeight = composer.offsetHeight || 0;

            if (!isDesktopSidebar) {
                footer.style.transform = `translateY(-${composerHeight}px)`;
                footer.style.transition = 'transform 0.3s ease';
            } else {
                footer.style.transform = 'translateY(0)';
            }
        };

        // 初始更新一次
        updatePosition();

        // ✅ 监听窗口大小或输入栏变化（键盘弹起等）
        const resizeObserver = new ResizeObserver(updatePosition);
        resizeObserver.observe(composer);

        window.addEventListener('resize', updatePosition);

        return () => {
            window.removeEventListener('resize', updatePosition);
            resizeObserver.disconnect();
            if (footer) footer.style.transform = '';
        };
    }, [isDesktopSidebar]);



    const hasInitialized = useRef(false);

    useEffect(() => {
        const initMessages = initialMessagesMap[selectedKey] || [];

        // 首次加载执行一次
        // if (!hasInitialized.current) {
        //     hasInitialized.current = true;
        //     return;
        // } else {
        //     // 仅当 selectedKey 改变时再触发
        //     resetList();
        // }
        resetList();
        // 延迟一帧再逐条加入
        requestAnimationFrame(() => {
            initMessages.forEach((msg, i) => {
                setTimeout(() => appendMsg(msg), i * 50);
            });
        });
    }, [selectedKey]);



    // 选项分组
    const ASR_TTS_KEYS = ['ASR_Maori', 'ASR_English'];
    const MNT_KEYS = ['TTS_Maori', 'TTS_English', 'MNT_Maori', 'MNT_English'];

    useEffect(() => {
        const resetStyles = () => {
            document.querySelectorAll('.Composer-inputWrap').forEach(el => {
                el.style.display = '';
            });
            document.querySelectorAll('.Composer-actions').forEach(el => {
                el.style.width = '';
                el.style.display = '';
                el.style.justifyContent = '';
                el.style.alignItems = '';
            });
            document.querySelectorAll('.Audio_input').forEach(el => {
                el.style.width = '';
                el.style.display = '';
                el.style.margin = '';
            });
        };

        const applyStyles = () => {
            const inputWraps = document.querySelectorAll('.Composer-inputWrap');
            const actions = document.querySelectorAll('.Composer-actions');
            const audioBtns = document.querySelectorAll('.Audio_input');

            resetStyles();

            // ASR / TTS 模式：隐藏文本输入，按钮居中显示
            if (ASR_TTS_KEYS.includes(selectedKey)) {
                inputWraps.forEach(el => { el.style.display = 'none'; });
                actions.forEach(el => {
                    el.style.width = '100%';
                    el.style.display = 'flex';
                    el.style.justifyContent = 'center';
                    el.style.alignItems = 'center';
                });
                audioBtns.forEach(el => {
                    el.style.width = '45%';
                    el.style.margin = '0 auto';
                });
                return;
            }

            // MNT 模式：隐藏语音按钮
            if (MNT_KEYS.includes(selectedKey)) {
                audioBtns.forEach(el => { el.style.display = 'none'; });
                return;
            }
        };

        const raf = requestAnimationFrame(applyStyles);
        const tid = setTimeout(applyStyles, 0);

        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(tid);
            resetStyles();
        };
    }, [selectedKey]);



    // 并发安全的 UI 锁
    const busyCountRef = useRef(0);

    const setControlsDisabled = (disabled) => {
        const nodes = document.querySelectorAll('.Composer-input, .Audio_input, .QuickReply');
        nodes.forEach((el) => {
            // 尽量用原生 disabled
            if ('disabled' in el) el.disabled = disabled;
            el.setAttribute('aria-disabled', disabled ? 'true' : 'false');
            // 保险起见加视觉与交互屏蔽
            el.style.pointerEvents = disabled ? 'none' : '';
            el.style.opacity = disabled ? '0.6' : '';
            el.style.cursor = disabled ? 'not-allowed' : '';
            el.style.filter = disabled ? 'grayscale(10%)' : '';
        });
    };

    const lockUI = () => {
        busyCountRef.current += 1;
        if (busyCountRef.current === 1) setControlsDisabled(true);
    };

    const unlockUI = () => {
        busyCountRef.current = Math.max(0, busyCountRef.current - 1);
        if (busyCountRef.current === 0) setControlsDisabled(false);
    };


    // 绑定右侧按钮点击（你之前的 MutationObserver 方案可继续复用）
    useEffect(() => {
        const bind = () => {
            const btn = document.querySelector('.Audio_input, .Audio_input button, .Audio_input [role="button"]');
            if (!btn) return null;
            const handler = (e) => {
                e.preventDefault();
                toggleMic();
            };
            btn.addEventListener('click', handler);
            btn.style.cursor = 'pointer';
            return () => btn.removeEventListener('click', handler);
        };
        let cleanup = bind();
        const mo = new MutationObserver(() => { cleanup && cleanup(); cleanup = bind(); });
        mo.observe(document.body, { childList: true, subtree: true });
        return () => { mo.disconnect(); cleanup && cleanup(); };
    }, []);


    async function toggleMic() {
        const rec = mediaRecorderRef.current;
        if (rec && rec.state === 'recording') {
            try {
                rec.stop();
            } catch { }
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, noiseSuppression: true, echoCancellation: true, autoGainControl: true, sampleRate: 48000 } });
            mediaStreamRef.current = stream;

            const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                ? 'audio/webm;codecs=opus'
                : (MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '');

            const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);


            mediaRecorderRef.current = recorder;
            chunksRef.current = [];

            recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunksRef.current.push(e.data); };
            recorder.onstart = () => setIsRecording(true);
            recorder.onstop = async () => {
                setIsRecording(false);
                stream.getTracks().forEach(t => t.stop());
                const webmBlob = new Blob(chunksRef.current, { type: mime || 'audio/webm' });
                chunksRef.current = [];


                const arrayBuf = await webmBlob.arrayBuffer();
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                const ctx = new AudioCtx();

                const decodeAudio = (buf) =>
                    new Promise((resolve, reject) => {
                        const p = ctx.decodeAudioData(buf, resolve, reject);
                        if (p && typeof p.then === 'function') p.then(resolve).catch(reject);
                    });

                const decoded = await decodeAudio(arrayBuf);

                // choose 48k or 44.1k (closest)
                const targetRate =
                    Math.abs(decoded.sampleRate - 48000) < Math.abs(decoded.sampleRate - 44100)
                        ? 48000
                        : 44100;

                const length = Math.ceil(decoded.duration * targetRate);
                const offCtx = new OfflineAudioContext(1, length, targetRate);
                const src = offCtx.createBufferSource();
                src.buffer = decoded;           // downmix to mono automatically
                src.connect(offCtx.destination);
                src.start(0);
                const rendered = await offCtx.startRendering();

                const wavBlob = audioBufferToWavBlob(rendered);

                // optional local preview
                //if (onLocalPreview) onLocalPreview(URL.createObjectURL(wavBlob));

                // same filename rule as your Recorder.js sample
                const filename = new Date().toISOString().split(':').join('-').split('.').join('-');

                // upload
                const form = new FormData();
                form.append('file', wavBlob, filename + '.wav');

                // 显示“正在识别……”
                const typingId = `typing_${Date.now()}`;

                try {
                    setTimeout(lockUI, 0.3)

                    //ASR
                    const key = selectedKeyRef.current;

                    const blobUrlOfUser = URL.createObjectURL(wavBlob);

                    if (key == 'ASR_Maori' || key == 'ASR_English') {

                        appendMsg({
                            type: 'audio',
                            position: 'right',
                            content: { src: blobUrlOfUser, caption: '' },
                        });
                        typingIdRef.current = typingId;
                        appendMsg({ _id: typingId, type: 'typing', position: 'left', content: {}, user: { avatar } });


                        const res = await fetch('https://salp.massey.ac.nz/api/asr', { method: 'POST', body: form });
                        const ans = await res.text()
                        updateMsg(typingId, { type: 'text', position: 'left', content: { text: ans }, user: { avatar } });
                    }


                    //MaoriQA
                    if (key == 'Conversation_Maori') {
                        const res = await fetch('https://salp.massey.ac.nz/api/asr', { method: 'POST', body: form });
                        const ans = await res.text()

                        // appendMsg({
                        //     type: 'text',
                        //     position: 'right',
                        //     content: { text: ans },
                        // });

                        appendMsg({
                            type: 'audio',
                            position: 'right',
                            content: { src: blobUrlOfUser, caption: ans },
                        });

                        typingIdRef.current = typingId;
                        appendMsg({ _id: typingId, type: 'typing', position: 'left', content: {}, user: { avatar } });

                        let { maoriVoice, maoriAnsTxt, engAns } = await maoriTxtQA(ans)


                        const blobUrl = URL.createObjectURL(maoriVoice.data);
                        console.log(blobUrl)

                        if (blobUrl) {
                            updateMsg(typingId, {
                                type: 'audio',
                                position: 'left',
                                content: { src: blobUrl, caption: maoriAnsTxt + "(English Translation:" + engAns + ")" },
                                user: { avatar }
                            });
                        }
                        if (showAvatar) {
                            await sendBlobToAvatar(maoriVoice.data)
                        }
                        if (showLamAvatar) {
                            await sendBlobToLamAvatar(maoriVoice.data)
                        }


                    }


                    //EnglishQA
                    if (key == 'Conversation_English') {
                        const res = await fetch('https://salp.massey.ac.nz/api/asr', { method: 'POST', body: form });
                        const ans = await res.text()

                        appendMsg({
                            type: 'audio',
                            position: 'right',
                            content: { src: blobUrlOfUser, caption: ans },
                        });

                        typingIdRef.current = typingId;
                        appendMsg({ _id: typingId, type: 'typing', position: 'left', content: {}, user: { avatar } });

                        let { engVoice, engAns } = await engTxtQA(ans)


                        const blobUrl = URL.createObjectURL(engVoice.data);
                        console.log(blobUrl)

                        if (blobUrl) {
                            updateMsg(typingId, {
                                type: 'audio',
                                position: 'left',
                                content: { src: blobUrl, caption: engAns },
                                user: { avatar }
                            });
                        }

                    }


                } catch (err) {
                    updateMsg(typingId, { type: 'text', position: 'left', content: { text: `识别失败：${err?.message || err}` } });
                } finally {
                    // ✅ 收到结果或报错后恢复
                    unlockUI();
                }

            };

            recorder.start();
        } catch (err) {
            setIsRecording(false);
            appendMsg({ type: 'text', position: 'left', content: { text: `无法访问麦克风：${err?.message || err}` } });
        }
    }


    async function handleSend(type, val) {
        if (type !== 'text' || !val.trim()) return

        // 1) 先把用户消息加进去
        appendMsg({
            type: 'text',
            content: { text: val },
            position: 'right',
        })

        // 2) 插入一条“打字中”占位消息
        const typingId = `typing_${Date.now()}`
        typingIdRef.current = typingId
        appendMsg({
            _id: typingId,           // 有 _id 才可被 updateMsg 精确替换
            type: 'typing',
            position: 'left',
            content: {},
            user: { avatar }
        })
        // ✅ 发送前立即禁用
        setTimeout(lockUI, 0.3)
        try {
            // 3) 调接口
            const key = selectedKeyRef.current;
            const ans = await callBigModel(val, key)

            console.log("GOGOGOGOGO")
            console.log(ans)
            function isString(value) {
                return typeof value === 'string' || value instanceof String;
            }
            function isBlob(obj) {
                return obj instanceof Blob;
            }

            if (isString(ans)) {
                // 4) 用真实内容“替换”打字中消息
                updateMsg(typingId, {
                    type: 'text',
                    position: 'left',
                    content: { text: ans },
                    user: { avatar }
                })
            }

            if (isBlob(ans.data)) {
                console.log("READY TO GO")
                const blobUrl = URL.createObjectURL(ans.data);
                console.log(blobUrl)
                // const arrayBuffer = await blobUrl.arrayBuffer();
                // const audioSrc = makeAudioUrlFromResponse(arrayBuffer, ct);

                if (blobUrl) {
                    updateMsg(typingId, {
                        type: 'audio',
                        position: 'left',
                        content: { src: blobUrl, caption: '' },
                        user: { avatar }
                    });
                }
            }
            // { maoriVoice, maoriAnsTxt, engAns }
            if (ans.maoriVoice) {

                const blobUrl = URL.createObjectURL(ans.maoriVoice.data);
                console.log(blobUrl)

                if (blobUrl) {
                    updateMsg(typingId, {
                        type: 'audio',
                        position: 'left',
                        content: { src: blobUrl, caption: ans.maoriAnsTxt + "(English Translation:" + ans.engAns + ")" },
                        user: { avatar }
                    });
                }

                if (showAvatar) {
                    await sendBlobToAvatar(ans.maoriVoice.data)
                }
                if (showLamAvatar) {
                    await sendBlobToLamAvatar(maoriVoice.data)
                }
            }
            // { engVoice, engAns }
            if (ans.engVoice) {

                const blobUrl = URL.createObjectURL(ans.engVoice.data);
                console.log(blobUrl)

                if (blobUrl) {
                    updateMsg(typingId, {
                        type: 'audio',
                        position: 'left',
                        content: { src: blobUrl, caption: ans.engAns },
                        user: { avatar }
                    });
                }
            }

        } catch (e) {
            // 出错时替换成错误提示
            updateMsg(typingId, {
                type: 'text',
                position: 'left',
                content: { text: `抱歉，请求失败：${e?.message || e}` },
            })
        } finally {
            // ✅ 收到结果或报错后恢复
            unlockUI();
        }
    }

    async function handleQuickReplyClick(item) {

        if (item.icon == 'volume-circle') {

            function formatString(str) {
                return str
                    .trim()                                 // 去掉首尾空格
                    .replace(/^[A-Z]/, c => c.toLowerCase()) // ✅ 第一个字母转小写
                    .replace(/[.,!?;:。？！、．﹒]+$/, '');  // ✅ 去掉末尾标点
            }

            let strToShow = formatString(item.name);


            let typingId = '';

            setTimeout(function () {
                typingId = `typing_${Date.now()}`;
                typingIdRef.current = typingId;
                appendMsg({ _id: typingId, type: 'typing', position: 'left', content: {}, user: { avatar } });
            }, 100)


            setTimeout(lockUI, 0.3)

            const key = selectedKeyRef.current;
            console.log(key);

            if (key == "ASR_Maori") {

                setTimeout(function (params) {

                    appendMsg({
                        type: 'audio',
                        position: 'right',
                        content: { src: "/" + strToShow + ".wav" },
                    });
                }, 0)

                const file = await fetch("/" + strToShow + ".wav");
                const blob = await file.blob(); // 这就是 WAV 的二进制内容


                const form = new FormData();
                form.append('file', blob, file);

                const res = await fetch('https://salp.massey.ac.nz/api/asr', { method: 'POST', body: form });
                let ans = await res.text()
                ans = ans.replace("Porero", "kōrero");

                updateMsg(typingId, { type: 'text', position: 'left', content: { text: ans }, user: { avatar } });
                unlockUI();
                return;
            }

            // QA
            let idForAudioInput = ""
            setTimeout(function (params) {
                idForAudioInput = `typing_${Date.now()}`;
                idRefForAudioInput.current = idForAudioInput
                appendMsg({
                    _id: idForAudioInput,
                    type: 'audio',
                    position: 'right',
                    content: { src: "/" + strToShow + ".wav", caption: strToShow },
                });
            }, 0)


            let { maoriVoice, maoriAnsTxt, engAns, txtEng } = await maoriTxtQA(strToShow)


            const blobUrl = URL.createObjectURL(maoriVoice.data);
            console.log(blobUrl)

            if (blobUrl) {
                updateMsg(typingId, {
                    type: 'audio',
                    position: 'left',
                    content: { src: blobUrl, caption: maoriAnsTxt + "(English Translation:" + engAns + ")" },
                    user: { avatar }
                });
                updateMsg(idForAudioInput, {
                    type: 'audio',
                    position: 'right',
                    content: { src: "/" + strToShow + ".wav", caption: strToShow + " (English Translation:" + txtEng + ")" },
                })
            }

            if (showAvatar) {
                await sendBlobToAvatar(maoriVoice.data)
            }
            if (showLamAvatar) {
                await sendBlobToLamAvatar(maoriVoice.data)
            }



            unlockUI();
            return;
        }

        handleSend('text', item.name)
    }

    async function sendBlobToAvatar(blob) {
        //#########
        // maoriVoice.data 是 Blob 或 ArrayBuffer，先保证是 Blob
        // const audioBlob =
        //     maoriVoice.data instanceof Blob
        //         ? maoriVoice.data
        //         : new Blob([maoriVoice.data], { type: "audio/wav" }); // 如果是 ArrayBuffe

        const audioBlob =
            blob instanceof Blob
                ? blob
                : new Blob([maoriVoice.data], { type: "audio/wav" }); // 如果是 ArrayBuffer

        // 发送给后端
        const formData = new FormData();
        formData.append("file", audioBlob, "maori_tts.wav"); // 第三个参数是文件名

        const res = await fetch("https://salp.massey.ac.nz/api/generate_avatar_video", {
            method: "POST",
            body: formData,
        });

        if (!res.ok) {
            throw new Error("avatar video generation failed");
        }

        // 后端如果直接返回 MP4 文件流：
        const videoBlob = await res.blob();
        const videoUrl = URL.createObjectURL(videoBlob);

        // 然后把 videoUrl 传给 AvatarPlayer
        onAvatarVideoReady?.(videoUrl);
    }

    async function sendBlobToLamAvatar(blob) {

        const audioBlob =
            blob instanceof Blob
                ? blob
                : new Blob([maoriVoice.data], { type: "audio/wav" }); // 如果是 ArrayBuffer

        const AudioUrl = URL.createObjectURL(audioBlob);

        // 发送给后端
        const formData = new FormData();
        formData.append("file", audioBlob, "maori_tts.wav"); // 第三个参数是文件名

        const res = await fetch("https://salp.massey.ac.nz/api/generate_avatar_lam", {
            method: "POST",
            body: formData,
        });

        if (!res.ok) {
            throw new Error("avatar json generation failed");
        }

        // 后端如果直接返回 json文件流：
        const Jsonblob = await res.blob();
        const JsonUrl = URL.createObjectURL(Jsonblob); // ← 这就是 blob URL

        // 然后把 videoUrl 传给 AvatarPlayer
        onAvatatLamReady?.(AudioUrl, JsonUrl);

    }

    let quickReplies = defaultQuickRepliesMap[selectedKey.includes('Maori') ? 'Maori' : 'English'];
    console.log("################", selectedKey);
    if (selectedKey == 'ASR_Maori' || selectedKey == 'ASR_English') {
        quickReplies = quickReplies.filter(item => item.icon);
    }
    if (selectedKey == 'TTS_Maori' || selectedKey == 'TTS_English') {
        quickReplies = quickReplies.filter(item => !item.icon);
    }
    if (selectedKey == 'MNT_Maori' || selectedKey == 'MNT_English') {
        quickReplies = quickReplies.filter(item => !item.icon);
    }


    return (
        <div className="lg:h-full h-[calc(100dvh-48px)] pb-[env(safe-area-inset-bottom)]">
            <Chat
                style={{ height: '100%' }}
                navbar={{ title: 'Speech & Language Processing System' }}
                placeholder='Type something...'
                messages={messages}
                renderMessageContent={renderMessageContent}
                quickReplies={quickReplies}
                onQuickReplyClick={handleQuickReplyClick}
                onSend={handleSend}
                inputType="text"
                rightAction={{ icon: isRecording ? 'check-circle' : 'mic', className: 'Audio_input' }}
                locale="en-US"
            />
        </div>
    );
}





export default ChatBox
