import Global from "../Global";
import {UploadFile} from "antd/lib/upload/interface";
import {Modal} from "antd";

/** 获取响应式colspan */
export const getColSpan = (pc = 1, pad?: number, padMini?: number, phone?: number) => {
    pad = pad || Math.max(pc - 1, 1)
    padMini = padMini || Math.max(pc - 1, 1)
    phone = phone || Math.max(pc - 1, 1)
    return {
        xxl: {span: 24 / pc},//屏幕 ≥ 1600px
        xl: {span: 24 / pc},//屏幕 ≥ 1200px
        lg: {span: 24 / pc},//屏幕 ≥ 992px
        md: {span: 24 / pad},//屏幕 ≥ 768px
        sm: {span: 24 / padMini},//屏幕 ≥ 576px
        xs: {span: 24 / phone}//屏幕 < 576px
    }
}

/** 获取上传组件文件对象 */
export const getUploaderFileItemByFileString = (id: string) => {
    return {
        uid: id,
        status: "success",
        name: `file-${id}`,
        url: Global.getFileUrl(id)
    } as UploadFile
}

export const getUploaderFileItemByIconString = (id: string) => {
    return {
        uid: id,
        status: "success",
        name: `icon-${id}`,
        url: Global.getSvgIconUrl(id)
    } as UploadFile
}

export const getFileStringByUploaderFileItem = (item: UploadFile) => {
    return item.uid
}

export const ImageType = ['jpg','jpeg','bmp','png','gif','svg','webp','avif','apng']

export const isImageType = (type?:string)=>{
    if(type) {
        return ImageType.includes(type.toLowerCase())||type.includes('image')
    }
    return false
}

export const showFilePreviewModal = (id: string | number, showAsIframe = false) => {
    Modal.info({
        icon: null,
        title: '预览',
        content: showAsIframe ? <iframe title={'预览'} src={Global.getFileUrl(id)}
                                        style={{border: "none", outline: 'none', width: '100%', height: '50vh'}}/> :
            <img alt={'预览图'} src={Global.getFileUrl(id)}
                 style={{width: '100%', height: '50vh', objectFit: 'contain'}}/>
        ,
        closable: true,
        maskClosable: true,
        okText: '确定'
    })
}

export const showSvgIconPreviewModal = (id: string, showAsIframe = false) => {
    Modal.info({
        icon: null,
        title: '预览',
        content: showAsIframe ? <iframe title={'预览'} src={Global.getSvgIconUrl(id)}
                                        style={{border: "none", outline: 'none', width: '100%', height: '50vh'}}/> :
            <img alt={'预览图'} src={Global.getSvgIconUrl(id,{noCache:true})}
                 style={{width: '100%', height: '50vh', objectFit: 'contain',border:'1px solid black'}}/>
        ,
        closable: true,
        maskClosable: true,
        okText: '确定'
    })
}