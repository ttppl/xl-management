/** 获取响应式colspan */
export const getColSpan = (pc=1,pad?:number,padMini?:number,phone?:number)=>{
    pad = pad||Math.max(pc-1,1)
    padMini = padMini||Math.max(pc-1,1)
    phone = phone||Math.max(pc-1,1)
    return {
        xxl:{span:24/pc},//屏幕 ≥ 1600px
        xl:{span:24/pc},//屏幕 ≥ 1200px
        lg:{span:24/pc},//屏幕 ≥ 992px
        md:{span:24/pad},//屏幕 ≥ 768px
        sm:{span:24/padMini},//屏幕 ≥ 576px
        xs:{span:24/phone}//屏幕 < 576px
    }
}