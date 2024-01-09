import {message} from "antd";

/** 轻提示错误信息 */
export function showFailMessage(msg: string | Error) {
    if (msg)
        message.error({
            content: msg?.toString(),
            duration: 8,
            // rtl: true,
            // top: 500,
            onClick: () => {
                message.destroy()
            }
        })
}

/** 轻提示成功信息 */
export function showSuccessMessage(msg: string) {
    if (msg)
        message.success({
            content: msg,
            duration: 3,
            // rtl: true,
            // top: 50,
            onClick: () => {
                message.destroy()
            }
        })
}