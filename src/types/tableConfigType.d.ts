import {EditableTableColumnType} from "../components/EditableTable";

export interface TableConfig<columnType>{
    /** table的id，用于右键滚动 */
    id?:string
    /** table列 */
    columns:EditableTableColumnType<columnType>[]
    /** 编辑框宽度 */
    editModalWidth?:string
    /** 固定操作列宽度 */
    operationWidth?:number
}