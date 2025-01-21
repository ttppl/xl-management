import {generateBaseRequest, post} from "./config";
import {BaseResultType, ColumnBoolean} from "../types/requestTypes";

/** 页面类型 */
export interface PageType {
    id: number
    pageName: string
    pageTitle: string
    pageDesc:string
    pageType: string
    pageStyle: string
    floorStyle: string
    elementStyle:string
    pageStyleText:string
    disabled: ColumnBoolean
    userId: number
    additionalInfo: string
    addTime: Date
    modifyTimestamp: Date
    floors?: PageFloorType[]
}

/** 页面楼层类型 */
export interface PageFloorType {
    id: number
    floorName: string
    floorType: string
    floorOrder: number
    floorStyle: string
    elementStyle:string
    disabled: ColumnBoolean
    pageId:number
    tags:string
    elements?: FloorElementType[]
    userId: number
    additionalInfo: string
    addTime: Date
    modifyTimestamp: Date
}

/** 楼层元素类型 */
export interface FloorElementType {
    id: number
    elementName: string
    elementType: string
    elementValueType: number
    elementValue: string
    elementOrder: number
    elementStyle: string
    disabled: ColumnBoolean
    pageFloorId:number
    tag:string
    image: string
    icon:string
    subName: string
    userId: number
    additionalInfo: string
    addTime: Date
    modifyTimestamp: Date
}

export const basePageRequest= generateBaseRequest<PageType, 'id'>({name:'page'})

export const basePageFloorRequest= generateBaseRequest<PageFloorType, 'id'>({name:'pageFloor',defaultOrderByClause:'floorOrder,id'})

export const baseFloorElementRequest= generateBaseRequest<FloorElementType, 'id'>({name:'floorElement',defaultOrderByClause:'elementOrder,id'})

interface Router_MovePageFloorBodyType{
    /** 页面Id */
    pageId:string
    /** 楼层Id */
    floorId:string
    /** 操作类型 */
    type:'up'|'down'
}

export const movePageFloor = (param:Router_MovePageFloorBodyType)=>{
    return post<BaseResultType<any>>('/page/movePageFloor',param)
}

interface Router_MovePageFloorElementBodyType{
    /** 楼层Id */
    floorId:string
    /** 元素Id */
    elementId:string
    /** 操作类型 */
    type:'up'|'down'
}

export const movePageFloorElement = (param:Router_MovePageFloorElementBodyType)=>{
    return post<BaseResultType<any>>('/page/movePageFloorElement',param)
}