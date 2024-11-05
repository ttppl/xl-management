import {OnGetDataType} from "./index";
import {showFailMessage} from "../../utils/message";
import {BaseModifyParamType, BaseRequestType} from "../../types/requestTypes";

function useTableRequest<RecordType extends object = any,Key extends keyof RecordType=any>(
    {
        getList,
        getAllList,
        add,
        modify,
        deletes
    }: BaseRequestType<RecordType,Key>) {
    const onGetData: OnGetDataType<RecordType>|undefined = (getAllList||getList)?async (page, filter) => {
        return (getAllList||getList)({...page} as any).then(res => {
            if (res.success) {
                return {data: res.data, total: res.total || 0,current:res.page||1,pageSize:res.pageSize||10}
            } else {
                showFailMessage(res.msg)
                throw new Error()
            }
        })
    }:undefined

    const onAddRecord = add?async (record: Partial<RecordType>) => {
        return add?.(record).then(res => {
            if (res.success) {
                return res.data.model
            }else {
                showFailMessage(res.msg)
                throw new Error()
            }
            return null
        }) || null
    }:undefined

    const onModifyRecord = modify?async (record: BaseModifyParamType<RecordType, keyof RecordType>) => {
        return modify?.(record).then(res=>{
            if(res.success){
                return res.data.model
            }else {
                showFailMessage(res.msg)
                throw new Error()
            }
            return null
        })||null
    }:undefined

    const onDeleteRecord = deletes?async (id:string|number) => {
        return deletes?.(id).then(res=>{
            if(res.success){
                return res.data.deleteId
            }else {
                showFailMessage(res.msg)
                throw new Error()
            }
            return null
        })||null
    }:undefined
    return {onGetData, onAddRecord,onModifyRecord,onDeleteRecord}
}

export default useTableRequest