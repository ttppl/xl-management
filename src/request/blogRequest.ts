import {generateBaseRequest} from "./config";
import {ColumnBoolean} from "../types/requestTypes";

/** 页面类型 */
export interface BlogType {
    id: number,
    userId: number,
    title: string,
    img: string,
    plainText: string,
    mdText: string,
    delta:string
    htmlText: string,
    type: string,
    tags: string,
    isPublic: ColumnBoolean,
    isDelete: ColumnBoolean,
    isTop: ColumnBoolean,
    viewCount: number,
    commentCount: number,
    likeCount: number,
    addTime: Date,
    modifyTimestamp: Date
}

export const baseBlogRequest= generateBaseRequest<BlogType, 'id'>({name:'blog'})
