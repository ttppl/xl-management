import EditableTable, {EditableTableColumnType} from "../../components/EditableTable";
import {useEffect, useState} from "react";
import {baseFloorElementRequest, FloorElementType} from "../../request/pageConfigRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {showFailMessage} from "../../utils/message";
import {getParaValueObj} from "../../request/parameterRequest";

interface FloorElementListPropsType{
    pageFloorId:number
}

function FloorElementList({pageFloorId}:FloorElementListPropsType) {

    /** table列 */
    const [columns,setColumns] = useState<EditableTableColumnType<FloorElementType>[]>([])
    /** 获取列配置 */
    useEffect(()=>{
        getParaValueObj<EditableTableColumnType<FloorElementType>[]>('floor_element_table_column_config').then(res=>{
            if(res) {
                setColumns(res)
            }
        })
    },[])

    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<FloorElementType,'id'>({
        ...baseFloorElementRequest,
        getList:(params)=>{
            if(!pageFloorId) {
                showFailMessage("未指定楼层")
                return Promise.reject()
            }
                return baseFloorElementRequest.getList({
                    ...params,
                    pageFloorId,
                })
        }
    })

    return <EditableTable<FloorElementType>
        id={'floorElement-table'}
        columns={columns}
        onGetData={onGetData}
        onAddRecord={onAddRecord}
        onModifyRecord={onModifyRecord}
        onDeleteRecord={onDeleteRecord}
        defaultAddRecord={{pageFloorId}}
    />
}


export default FloorElementList
