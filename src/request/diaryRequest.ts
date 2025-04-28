import {generateBaseRequest} from "./config";

export interface DiaryModelType{
    /** ID */
    id : number
    /** 类型 */
    type : string
    /** 日期 */
    date : string
    /** 星期 */
    week : string
    /** 地点 */
    location : string
    /** 天气 */
    weather : string
    /** 标题 */
    title : string
    /** 用户ID */
    userId : string
    /** 内容 */
    content : string
    /** 富文本内容 */
    htmlText : string
    /** 是否公开 */
    isPublish : 'Y'|'N'
    /** 附加信息 */
    attachComment : string
    /** 添加时间 */
    addTime : Date
    /** 上一修改时间 */
    lastModifyTime : Date
}

export const baseDiaryRequest= generateBaseRequest<DiaryModelType, 'id'>({name:'diary'})
