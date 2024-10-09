import EditableTable, {EditableTablePropsType} from "../../components/EditableTable";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {Button, Modal} from "antd";
import {baseBlogRequest, BlogType} from "../../request/blogRequest";
import useTableConfig from "../../hooks/useTableConfig";
import Global from "../../Global";
import {useNavigate} from "react-router-dom";
import {BaseFormItemPropsType} from "../../types/commonTypes";
import {useEffect, useState} from "react";
import {isNull} from "../../utils/check";
import IconLocal from "../../components/IconLocal";

const handlePreviewBlog = (id:string|number)=>{
    window.open(`${Global.baseUrl}/preview/blog/${id}`)
}

function BlogList({operations, header, ...props}: Partial<EditableTablePropsType<BlogType>>) {

    const navigate = useNavigate()
    const {config, checkConfigIsValid} = useTableConfig<BlogType>({configParaKey: 'blog_list_page_config'})
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<BlogType, 'id'>(baseBlogRequest)


    const getOperations: EditableTablePropsType<BlogType>['operations'] = (nodes, record, index) => {
        const opt = [...nodes,
            <Button onClick={() => navigate(`/blog/edit/${record.id}`)}>编辑博客</Button>,
            <Button onClick={() => handlePreviewBlog(record.id)}>预览</Button>]
        if (operations) {
            return operations(opt, record, index)
        }

        return opt
    }

    if (!config || checkConfigIsValid()) {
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
            header={(nodes)=>[<Button onClick={()=>navigate('/blog/edit')}>新增</Button>,...nodes.slice(1)]}
            {...config}
            {...props}
        />
    </>
}


export default BlogList

export const BlogSelector = ({value, onChange,onSelect}: BaseFormItemPropsType<number|undefined,BlogType>) => {
    const [selected, setSelected] = useState<BlogType>()
    useEffect(() => {
        if (!selected && !isNull(value)) {
            baseBlogRequest.getById(value).then(res => {
                if (res.success) {
                    setSelected(res.data)
                }
            })
        }
    }, [value, selected]);

    const handleChange = (blog?: BlogType) => {
        if (blog) {
            onChange?.(blog.id)
            // onSelect?.(blog)
            setSelected(blog)
        } else {
            onChange?.(undefined)
            // onSelect?.(undefined)
            setSelected(undefined)
        }
    }


    const [modalVisible, setModalVisible] = useState(false)

    const selectedNode = selected?<span style={{marginRight: '10px',cursor:'pointer'}} title={'预览'} onClick={()=>handlePreviewBlog(selected?.id)}>{selected?.title}</span>:null


    return <div>
        {selectedNode}
        <Button onClick={() => setModalVisible(true)}>选择</Button>
        <Modal open={modalVisible}
               onCancel={() => setModalVisible(false)}
               onOk={() => {
                   onSelect?.(selected)
                   setModalVisible(false)
               }}
               cancelText={'取消'}
               okText={'确认'}
               style={{
                   top: '5vh'
               }}
               width={'90vw'}
               bodyStyle={{
                   maxHeight: '80vh',
                   overflow: 'auto'
               }}>
            {selected &&
                <div style={{marginBottom: '10px', display: 'flex', alignItems: 'center'}}>
                    <span>当前选中：{selectedNode}</span>
                    <IconLocal className={"close"} title={'清除'} size={16} onClick={() => handleChange()}/>
                </div>}
            <BlogList rowSelection={{
                type: 'radio',
                selectedRowKeys: selected ? [selected?.id] : [],
                onChange: (ids, selectedRows) => handleChange(selectedRows[0])
            }}
                      operations={(nodes) => nodes[3]} operationWidth={90}/>
        </Modal>
    </div>
}