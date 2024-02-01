import {Button, Col, Input, Row, Table, Upload} from "antd";
import {UploadFile} from "antd/lib/upload/interface";
import {getUploaderFileItemByFileString, ImageType, isImageType, showFilePreviewModal} from "../../../utils/antdUtil";
import useTableConfig from "../../../hooks/useTableConfig";
import {baseFileRequest, FileType} from "../../../request/fileRequest";
import useTableRequest from "../../EditableTable/useTableRequest";
import useTable from "../../EditableTable/useTable";
import {isMobile} from "../../../utils/check";
import React, {ChangeEvent} from "react";
import useMouseRightScroll from "../../../hooks/useMouseRightScroll";
import FormItem from "antd/es/form/FormItem";
import useUpload from "../../../hooks/useUpload";

interface FileListSelectorPropsType {
    fileList: UploadFile[]
    onChange: (fileList: UploadFile[]) => void
    maxCount?: number
    type?:'img'|'all'
}
const Types:Record<string, string[]> = {
    img:ImageType
}

function FileListSelector({fileList, onChange, maxCount,type}: FileListSelectorPropsType) {

    // const handleCustomUpload = async (option: UploadRequestOption) => {
    //     const res = await uploadFile({file: option.file as any, ...data})
    //     if (res.success) {
    //         const fileModel = res.data[0]
    //         onChange?.(fileModel.id)
    //     } else {
    //         // @ts-ignore
    //         option.onError()
    //     }
    // }

    const {config,checkConfigIsValid} = useTableConfig<FileType>({configParaKey:'file_list_page_config'})
    const request = useTableRequest<FileType, 'id'>({
        ...baseFileRequest,
        getList:(params)=>{
            return baseFileRequest.getList({fileType:Types[type as any],...params,orderBy:'addTime desc'})
        }
    })

    const {
        mergeColumns,
        dataSource,
        loading,
        setLoading,
        tableParams,
        setTableParams,
        handleTableChange,
        handleResetTableParams,
        loadData
    } = useTable<FileType>({...config,...request} as any)
    const handleSearchKeyChange = (e: ChangeEvent<HTMLInputElement>) => {
        setTableParams({
            ...tableParams,
            filters: {...tableParams.filters, key: e.target.value}
        })
    }
    const handleSearch = () => {
        loadData({
            ...tableParams,
            pagination: {
                ...tableParams.pagination,
                current: 1
            }
        })
    }


    useMouseRightScroll(`#${config?.id} .ant-table-content`)

    const {showUploader} = useUpload()

    const handleUploadFile = ()=>{
        showUploader().then(res=>{
            onChange?.(res.map(file => getUploaderFileItemByFileString(file.id.toString())))
            loadData()
        })
    }

    return <>
        <Row gutter={[10,10]} style={{marginBottom:'10px'}}>
            <Col key='upload'>
                <Button onClick={handleUploadFile}>上传</Button>
            </Col>
            <Col key='refresh'>
                <Button onClick={() => loadData()}>刷新</Button>
            </Col>,
            <Col key='search'>
                <FormItem label={'关键字搜索'} style={{margin: 0, paddingLeft: '10px'}}>
                    <Input value={tableParams.filters?.key as string}
                           onPressEnter={handleSearch}
                           onChange={handleSearchKeyChange}/>
                </FormItem>
            </Col>,
            <Col key='searchButton'>
                <Button onClick={handleSearch} type={"primary"}>搜索</Button>
            </Col>,
            <Col key='reset'>
                <Button onClick={handleResetTableParams}>重置</Button>
            </Col>
            <Col span={24}>
                <Upload fileList={fileList}
                        listType={"picture-card"}
                        onChange={(option) => onChange?.(option.fileList)}
                        onPreview={(file) => showFilePreviewModal(file.uid)}
                />
            </Col>
        </Row>
        <Table
            {...config}
            columns={[...mergeColumns,{
                title: '操作',
                key: 'operation',
                fixed: isMobile()?false:'right',
                width: 100,
                render: (value, record, index) => {
                    return <Button onClick={()=>showFilePreviewModal(record.id,!isImageType(record.fileType))}>预览</Button>
            }}]}
            rowSelection={{
                type: 'checkbox',
                selectedRowKeys: fileList.map(item => parseFloat(item.uid)),
                onChange: (ids) => onChange?.(ids.map(id => getUploaderFileItemByFileString(id.toString()))),
                getCheckboxProps: (record) => ({
                    disabled: !!((maxCount && fileList.length >= maxCount) && !fileList.map(item => parseFloat(item.uid)).includes(record.id))
                }),
            }}
            scroll={{x: '100%'}}
            dataSource={dataSource}
            loading={loading}
            pagination={tableParams.pagination}
            onChange={handleTableChange}
        />
    </>
}

export default FileListSelector