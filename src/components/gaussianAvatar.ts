import * as GaussianSplats3D from "gaussian-splat-renderer-for-lam";
import bsData from "../assets/lam/bsData.json";

export class GaussianAvatar {
  private _avatarDivEle: HTMLDivElement;
  private _assetsPath = "";
  public curState = "Idle";
  private _renderer: GaussianSplats3D.GaussianSplatRenderer | null = null;

  // 新的表情数据（网络返回）
  private newBsData: any | null = null;
  // 是否使用 newBsData（true: 播放请求返回的动画；false: idle 播放本地 bsData）
  private useActive = false;

  expressitionData: any = {};
  startTime = 0; // 当前这段动画的起始时间（无论 idle 还是 active）

  constructor(container: HTMLDivElement, assetsPath: string) {
    this._avatarDivEle = container;
    this._assetsPath = assetsPath;
    this._init();
  }

  private _init() {
    if (!this._avatarDivEle || !this._assetsPath) {
      throw new Error("Lack of necessary initialization parameters");
    }
  }

  private changeCameraSize() {
    // ✅ 在这里放大人像：直接改内部 three.js 相机
    const anyRenderer: any = this._renderer;
    const viewer = anyRenderer.viewer;      // 里面通常有 controls
    const camera = viewer.camera;      // 就是截图里的 PerspectiveCamera

    if (camera) {
      // 1. 缩小视野，让人看起来更大（默认是 50）
      camera.fov = 40;          // 可以再改成 30 / 28 继续放大
      camera.near = 0.2;       // 近裁剪面稍微靠近一点
      camera.updateProjectionMatrix();

      // 2. 把相机往前挪一点
      //    如果原点在人物附近，z 越小，人越大
      if (camera.position && typeof camera.position.z === "number") {
        // 往前走一半距离，觉得还小可以改成 0.4 / 0.3
        camera.position.z *= 0.5;
        camera.position.y = 1.73;
      } else if (camera.position?.set) {
        // 如果没有 z，可以直接给一个经验值
        camera.position.set(0, 0.06, 0.6);
      }
    }

  }

  /**
   * ✅ 对外：初始化渲染器并进入 Idle 状态
   * 注意：只初始化一次 _renderer
   */
  public async idle() {
    if (!this._renderer) {
      this._renderer = await GaussianSplats3D.GaussianSplatRenderer.getInstance(
        this._avatarDivEle,
        this._assetsPath,
        {
          getChatState: this.getChatState.bind(this),
          getExpressionData: this.getExpressionData.bind(this),
          backgroundColor: "0x000000",
        },
      );
    }

    this.changeCameraSize()

    console.log("LAM renderer = ", this._renderer);



    console.log("GOJGOGJOGJ");

    this.useActive = false;
    this.curState = "Idle";
    this.startTime = performance.now() / 1000;

    // 停掉上次的音频（如果还在播）
    if (this._audio && !this._audio.paused) {
      this._audio.pause();
      this._audio.currentTime = 0;
    }
  }


  /**
   * ✅ 对外：开始播放网络返回的 bsData（不会重新创建 renderer）
   */
  public async start(newBsData: any, audioUrl: string) {
    this.newBsData = newBsData;

    // 🎧 创建或更新 audio
    if (!this._audio) {
      this._audio = new Audio();
    }
    this._audio.src = audioUrl;
    this._audio.currentTime = 0;

    // ▶ 同一时刻启动“时间线”和音频
    this.startTime = performance.now() / 1000;
    this.useActive = true;
    this.curState = "Responding";

    // 为了尽量对齐，把 play() 放在设置 startTime 之后立即调用
    // 注意：需要由用户交互触发（点击按钮等），否则浏览器可能拦截自动播放
    this._audio.play().catch(err => {
      console.warn("audio play failed:", err);
    });

    // （下面这些定时器是你原来的逻辑，可以保留/删掉）
    setTimeout(() => {
      this.curState = "Listening";
    }, 5000);
    setTimeout(() => {
      this.curState = "Thinking";
    }, 6000);
    setTimeout(() => {
      this.curState = "Responding";
    }, 10000);

    // 🎬 也可以在音频播完后自动回到 Idle
    this._audio.onended = () => {
      this.useActive = false;
      this.curState = "Idle";
      this.startTime = performance.now() / 1000; // 让 Idle 从头开始
    };
  }


  public getChatState() {
    return this.curState;
  }

  /**
   * 🔁 渲染器真正调用的唯一入口
   * 根据 useActive 决定用 idle 还是 newBsData
   */
  private getExpressionData() {
    if (this.useActive && this.newBsData) {
      return this.getArkitFaceFrame();         // 播放网络返回动画
    } else {
      return this.getArkitFaceFrameWhenIdle(); // 播放 bsData 最后一秒
    }
  }

  /**
   * 🔹 使用 newBsData 播放整段，不循环（你的逻辑保持不变）
   */
  public getArkitFaceFrame() {
    const length = this.newBsData["frames"].length;

    const frameInfoInternal = 1.0 / 30.0;  // 30 FPS
    const currentTime = performance.now() / 1000;
    const delta = currentTime - this.startTime; // 已播放时间

    // 当前应该处于第几帧（不循环）
    let frameIndex = Math.floor(delta / frameInfoInternal);

    // 不能超过最后一帧
    if (frameIndex >= length) {
      frameIndex = length - 1;  // 停在最后一帧
    }

    this.expressitionData = {};
    this.newBsData["names"].forEach((name: string, index: number) => {
      this.expressitionData[name] =
        this.newBsData["frames"][frameIndex]["weights"][index];
    });

    return this.expressitionData;
  }

  /**
   * 🔹 Idle 时：播放本地 bsData 的“最后一秒”
   * 你现在的逻辑是播一次停住，如果想循环可以顺便给你改
   */
  public getArkitFaceFrameWhenIdle() {
    const totalFrames = bsData["frames"].length;
    const fps = 30;
    const lastSecondFrameCount = fps; // 1秒 = 30帧

    // 取最后 1 秒的帧区间
    const firstFrameOfLast1s = Math.max(0, totalFrames - lastSecondFrameCount);

    const frameInterval = 1 / fps;
    const currentTime = performance.now() / 1000;
    const delta = currentTime - this.startTime;

    // 计算当前落在最后 1 秒区间内对应第几帧（不循环版本）
    let frameIndex = Math.floor(delta / frameInterval);

    // 播放范围：从 firstFrameOfLast1s 到 totalFrames - 1
    frameIndex = firstFrameOfLast1s + frameIndex;

    // 播放完停止在最后一帧
    if (frameIndex >= totalFrames) {
      frameIndex = totalFrames - 1;
    }

    // 组装表情权重
    this.expressitionData = {};
    bsData["names"].forEach((name: string, index: number) => {
      this.expressitionData[name] =
        bsData["frames"][frameIndex]["weights"][index];
    });

    return this.expressitionData;
  }
}



