import {getQueryString} from "./utils/common";

class Global {
    /** 是否为ip请求 */
    get isIpRequest(){
        return /^(\d{1,3}\.){3}\d{1,3}$/.test(window.location.hostname)
    }
    get isTest(){
        return window.location.pathname.startsWith('/test/')//||window.location.hostname.startsWith('test.')
    }
    /** 请求地址 */
    get baseUrl() {
        let origin = window.location.origin
        let url = '/api'
        if(process.env.NODE_ENV==="development") {
            origin =  'https://www.lzxll.com'
            // origin = 'http://localhost:5000'
        }
        if(this.isTest){
            url = '/api-test'
        }
        return origin+url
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
        size?:string|number,
        noCache?:boolean
        timestamp?: number;
    }){
        if(!name.startsWith('http')) {
            if(options?.noCache){
                options.timestamp = new Date().getTime()
                delete options.noCache
            }
            return `${this.baseIconUrl}${name}?${getQueryString(options)}`
        }
        return name
    }
}

export default new Global()
