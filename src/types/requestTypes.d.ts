/** HTTP基本返回类型 */
export interface BaseResultType<DataType>{
    data:DataType,
    msg:string,
    code:number,
    status:number,
    total?: number,
    pageSize?: number,
    page?:number
    statusDesc: string,
    success: boolean
}
/** 添加方法的data基本返回类型 */
export interface BaseAddResultDataType<DataType=any>{
    "insert": {
        "fieldCount": number,
        "affectedRows": number,
        "insertId": number,
        "serverStatus": number,
        "warningCount": number,
        "message": string,
        "protocol41": boolean,
        "changedRows": number
    },
    "model": DataType
}
/** 修改方法的data基本返回类型 */
export interface BaseModifyResultDataType<DataType=any>{
    "update": {
        "fieldCount": number,
        "affectedRows": number,
        "insertId": number,
        "serverStatus": number,
        "warningCount": number,
        "message": string,
        "protocol41": boolean,
        "changedRows": number
    },
    "model": DataType
}
/** 删除方法的data基本返回类型 */
export interface BaseDeleteResultDataType{
    "fieldCount": number,
    "affectedRows": number,
    "insertId": number,
    "serverStatus": number,
    "warningCount": number,
    "message": string,
    "protocol41": boolean,
    "changedRows": number,
    "deleteId": string
}
/** 修改方法的基本参数类型 */
export type BaseModifyParamType<T,P extends keyof T> = Partial<T> & Pick<T, P>

/** 查询列表的基本参数类型 */
export type BaseGetListParamType<T=never> = Partial<Record<Extract<keyof T, string>, any>> & {
    key?: string
    page?: number
    pageSize?: number
    orderBy?: string
}

/** 数据库布尔数据类型 */
export type ColumnBoolean = 'Y'|'N'|undefined

/** 数据库权限数据类型 */
export type ColumnAuthority = 'PUBLIC' | 'PRIVATE'| 'AUTH' | undefined

/** 基本请求类型 */
export interface BaseRequestType<RecordType,key extends keyof RecordType> {
    getList: (params: BaseGetListParamType<RecordType>) => Promise<BaseResultType<RecordType[]>>
    getAllList: (params: BaseGetListParamType<RecordType>) => Promise<BaseResultType<RecordType[]>>
    add: (params: Partial<RecordType>) => Promise<BaseResultType<BaseAddResultDataType<RecordType>>>
    modify: (params: BaseModifyParamType<RecordType, key>) => Promise<BaseResultType<BaseModifyResultDataType<RecordType>>>
    deletes: (id: string|number) => Promise<BaseResultType<BaseDeleteResultDataType>>
    getById:(params: string|number,queryParams?:Record<string, any>) => Promise<BaseResultType<RecordType>>
    getByUniqueKey:(params: string|number) => Promise<BaseResultType<RecordType>>
    getColumnOptions:<T=string>(columnName:keyof RecordType & string)=>Promise<BaseResultType<T[]>>
}