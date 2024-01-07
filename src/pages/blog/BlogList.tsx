import {useRef} from "react";
import EditableTable, {EditableTablePropsType, EditableTableRefType} from "../../components/EditableTable";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {Button} from "antd";
import {baseBlogRequest, BlogType} from "../../request/blogRequest";
import useTableConfig from "../../hooks/useTableConfig";

function BlogList() {

    const {config,checkConfigIsValid} = useTableConfig<BlogType>({configParaKey:'blog_list_page_config'})
    const tableRef = useRef<EditableTableRefType>(null)
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<BlogType, 'id'>(baseBlogRequest)

    const getOperations: EditableTablePropsType<BlogType>['operations'] = (node, record, index) => {
        return <>
            {node}
            <Button>编辑博客</Button>
        </>
    }

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }


    return <>
        <EditableTable<BlogType>
            ref={tableRef}
            {...config}
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
        />
    </>
}


export default BlogList
