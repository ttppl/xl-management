import EditableTable, {EditableTablePropsType} from "../../components/EditableTable";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {Button} from "antd";
import {baseBlogRequest, BlogType} from "../../request/blogRequest";
import useTableConfig from "../../hooks/useTableConfig";
import Global from "../../Global";
import {useNavigate} from "react-router-dom";

function BlogList() {

    const navigate = useNavigate()
    const {config,checkConfigIsValid} = useTableConfig<BlogType>({configParaKey:'blog_list_page_config'})
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<BlogType, 'id'>(baseBlogRequest)

    const getOperations: EditableTablePropsType<BlogType>['operations'] = (node, record) => {
        return <>
            {node}
            <Button onClick={()=>navigate(`/blog/edit/${record.id}`)}>编辑博客</Button>
            <Button onClick={()=>window.open(`${Global.baseUrl}/preview/blog/${record.id}`)}>预览</Button>
        </>
    }

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }


    return <>
        <EditableTable<BlogType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            {...config}
        />
    </>
}


export default BlogList
