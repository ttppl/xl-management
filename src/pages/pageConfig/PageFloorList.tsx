import EditableTable from "../../components/EditableTable";
import {basePageFloorRequest, PageFloorType} from "../../request/pageConfigRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {showFailMessage} from "../../utils/message";
import FloorElementList from "./FloorElementList";
import useTableConfig from "../../hooks/useTableConfig";

interface PageFloorListPropsType{
    pageId:number
}

function PageFloorList({pageId}:PageFloorListPropsType) {

    const {config,checkConfigIsValid} = useTableConfig<PageFloorType>({configParaKey:'pageFloor_list_page_config'})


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

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <EditableTable<PageFloorType>
        {...config}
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
