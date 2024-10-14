import {getQueryString} from "./utils/common";

class Global {
    /** 是否为ip请求 */
    get isIpRequest(){
        return /^(\d{1,3}\.){3}\d{1,3}$/.test(window.location.hostname)
    }
    get isTest(){
        return window.location.pathname.startsWith('/test/')
    }
    /** 请求地址 */
    get baseUrl() {
        /** ip地址请求直接访问ip地址 */
        // if (this.isIpRequest) {
        //     return 'http://47.108.50.176:5000'
        // }
        if(process.env.NODE_ENV==="development") {
            return 'https://m.lzxll.com/api'
            // return 'http://localhost:5000'
        }

        if(this.isTest){
            return window.location.origin+'/api-test'
        }
        return window.location.origin+'/api'
        // return process.env.REACT_APP_BASE_REQUEST_URL || ''
    }
    /** 文件请求地址 */
    get baseFileUrl(){
        return `${this.baseUrl}/file/id/`
    }
    /** 图标请求地址 */
    get baseIconUrl(){
        return `${this.baseUrl}/svgIcon/name/`
    }
    /** ws请求地址 */
    get baseWsUrl(){
        return this.baseUrl.replace(/http(s)?/,this.baseUrl.includes('https')?'wss':'ws')
    }
    get baseCodeRunEditorUrl(){
        if(window.location.hostname==='localhost'){
            return `https://www.lzxll.com/web-editor/#/id/`
        }
        return window.location.origin+'/web-editor/#/id/'
    }

    getFileUrl(id:string|number){
        if((id||id===0)&&!id.toString().startsWith('http')) {
            return `${this.baseFileUrl}${id}`
        }
        return id as string
    }

    getSvgIconUrl(name:string,options?:{
        color?:string,
        width?:string|number
        height?:string|number
        size?:string|number
    }){
        if(!name.startsWith('http')) {
            return `${this.baseIconUrl}${name}?${getQueryString(options)}`
        }
        return name
    }
}

export default new Global()
