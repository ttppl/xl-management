import EditableTable, {EditableTableColumnType} from "../../components/EditableTable";
import {useEffect, useState} from "react";
import {basePageRequest, PageType} from "../../request/pageConfigRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import PageFloorList from "./PageFloorList";
import {getParaValueObj} from "../../request/parameterRequest";

function PageList() {

    /** table列 */
    const [columns,setColumns] = useState<EditableTableColumnType<PageType>[]>([])
    /** 获取列配置 */
    useEffect(()=>{
        getParaValueObj<EditableTableColumnType<PageType>[]>('page_table_column_config').then(res=>{
            if(res) {
                setColumns(res)
            }
        })
    },[])

    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<PageType,'id'>(basePageRequest)

    return <EditableTable<PageType>
        id={'page-table'}
        columns={columns}
        onGetData={onGetData}
        onAddRecord={onAddRecord}
        onModifyRecord={onModifyRecord}
        onDeleteRecord={onDeleteRecord}
        defaultAddRecord={{disabled:'N'}}
        expandable={{expandedRowRender:(record)=>{
                return <PageFloorList pageId={record.id}/>
            },defaultExpandedRowKeys:['0']
        }}
    />
}


export default PageList
