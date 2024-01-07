import EditableTable from "../../components/EditableTable";
import {basePageRequest, PageType} from "../../request/pageConfigRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import PageFloorList from "./PageFloorList";
import useTableConfig from "../../hooks/useTableConfig";

function PageList() {

    const {config,checkConfigIsValid} = useTableConfig<PageType>({configParaKey:'page_list_page_config'})


    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<PageType,'id'>(basePageRequest)

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <EditableTable<PageType>
        {...config}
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
