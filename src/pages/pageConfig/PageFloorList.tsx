import EditableTable, {EditableTableColumnType} from "../../components/EditableTable";
import {useEffect, useState} from "react";
import {basePageFloorRequest, PageFloorType} from "../../request/pageConfigRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {showFailMessage} from "../../utils/message";
import FloorElementList from "./FloorElementList";
import {getParaValueObj} from "../../request/parameterRequest";

interface PageFloorListPropsType{
    pageId:number
}

function PageFloorList({pageId}:PageFloorListPropsType) {

    /** table列 */
    const [columns,setColumns] = useState<EditableTableColumnType<PageFloorType>[]>([])
    /** 获取列配置 */
    useEffect(()=>{
        getParaValueObj<EditableTableColumnType<PageFloorType>[]>('page_floor_table_column_config').then(res=>{
            if(res) {
                setColumns(res)
            }
        })
    },[])

    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<PageFloorType,'id'>({
        ...basePageFloorRequest,
        getList:(params)=>{
            if(!pageId) {
                showFailMessage("未指定页面")
                return Promise.reject()
            }
                return basePageFloorRequest.getList({
                    ...params,
                    pageId,
                })
        }
    })

    return <EditableTable<PageFloorType>
        id={'pageFloor-table'}
        columns={columns}
        onGetData={onGetData}
        onAddRecord={onAddRecord}
        onModifyRecord={onModifyRecord}
        onDeleteRecord={onDeleteRecord}
        defaultAddRecord={{pageId}}
        expandable={{expandedRowRender:(record)=>{
                return <FloorElementList pageFloorId={record.id}/>
            },defaultExpandedRowKeys:['0']
        }}
    />
}


export default PageFloorList
