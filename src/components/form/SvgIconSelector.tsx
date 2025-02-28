import {BaseFormItemPropsType} from "../../types/commonTypes";
import {UploadFile, UploadProps} from "antd/lib/upload/interface";
import React, {ReactNode, useMemo, useState} from "react";
import {
    getFileStringByUploaderFileItem,
    getUploaderFileItemByIconString,
    showSvgIconPreviewModal
} from "../../utils/antdUtil";
import {Col, Modal, Upload} from "antd";
import IconLocal from "../IconLocal";
import SvgIconList from "../../pages/svgIconList";

interface SvgIconSelectorPropsType extends BaseFormItemPropsType<string>, Omit<UploadProps, 'onChange'> {
    maxCount?: number,
    children?: ReactNode
}

export const SvgIconSelector = ({value, onChange, maxCount = 1, children, ...rest}: SvgIconSelectorPropsType) => {
    //
    // const {config, checkConfigIsValid} = useTableConfig<SvgIconType>({configParaKey: 'svgIcon_list_page_config'})
    // const request = useTableRequest<SvgIconType, 'id'>({
    //     ...baseSvgIconRequest,
    //     getList: (params) => {
    //         return baseSvgIconRequest.getList({...params, orderBy: 'addTime desc'})
    //     }
    // })
    //
    // const {
    //     dataSource,
    //     loading,
    //     tableParams,
    //     setTableParams,
    //     handleTableChange,
    //     handleResetTableParams,
    //     loadData
    // } = useTable<SvgIconType>({...config,primaryKey:'name',...request} as any)
    //
    //
    // const previewColumns = useMemo(() => {
    //     const cols = cloneDeep(config?.columns || [])
    //     cols.splice(1, 0, {
    //         key: 'preview',
    //         title: '图标',
    //         dataIndex: 'name',
    //         width: '4rem',
    //         render: (txt,record) => {
    //             return <Row justify={"center"} align={"middle"}>
    //                 <img style={{border:'1px solid black'}} src={Global.getSvgIconUrl(record.name, {size: 40,noCache:true})} alt={'预览图'}/>
    //             </Row>
    //         }
    //     })
    //     return cols
    // }, [config?.columns])


    // const handleSearchKeyChange = (e: ChangeEvent<HTMLInputElement>) => {
    //     setTableParams({
    //         ...tableParams,
    //         filters: {...tableParams.filters, key: e.target.value}
    //     })
    // }
    //
    // const handleSearch = () => {
    //     loadData({
    //         ...tableParams,
    //         pagination: {
    //             ...tableParams.pagination,
    //             current: 1
    //         }
    //     })
    // }


    // useMouseRightScroll(`#${config?.id} .ant-table-content`)


    const fileList = useMemo<UploadFile[]>(() => {
        return value?.split(',').filter(n => n).map(id => getUploaderFileItemByIconString(id)) || []
    }, [value])


    const handleChange = (files: UploadFile[]) => {
        onChange?.(files.map(file => getFileStringByUploaderFileItem(file)).join(','))
    }


    const [modalVisible, setModalVisible] = useState(false)

    // const {showFormModal} = useAddSvgIcon()
    //
    // const handleAdd = ()=>{
    //     showFormModal().then(svg=>{
    //         onChange?.(svg.name)
    //         loadData()
    //     })
    // }
    //
    // if (!config || checkConfigIsValid()) {
    //     return checkConfigIsValid() as any
    // }

    return <div>
        <Upload fileList={fileList}
                onChange={(option) => handleChange(option.fileList)}
                onPreview={(file) => setModalVisible(true)}
                {...rest}
        >
            {(maxCount && fileList.length >= maxCount) ? null : <div style={{
                height: '100%',
                width: '100%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }} onClick={(e) => {
                e.preventDefault();
                e.stopPropagation()
                setModalVisible(true)
            }}>
                {children || <IconLocal title={'添加图标'} className={"add"}/>}
            </div>}
        </Upload>
        <Modal open={modalVisible}
               forceRender={false}
               onCancel={() => setModalVisible(false)}
               onOk={() => setModalVisible(false)}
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
            {/*<Row gutter={[10,10]} style={{marginBottom:'10px'}}>*/}
            {/*    <Col key='add'>*/}
            {/*        <Button onClick={() => handleAdd()}>新增</Button>*/}
            {/*    </Col>,*/}
            {/*    <Col key='refresh'>*/}
            {/*        <Button onClick={() => loadData()}>刷新</Button>*/}
            {/*    </Col>,*/}
            {/*    <Col key='search'>*/}
            {/*        <FormItem label={'关键字搜索'} style={{margin: 0, paddingLeft: '10px'}}>*/}
            {/*            <Input value={tableParams.filters?.key as string}*/}
            {/*                   onPressEnter={handleSearch}*/}
            {/*                   onChange={handleSearchKeyChange}/>*/}
            {/*        </FormItem>*/}
            {/*    </Col>,*/}
            {/*    <Col key='searchButton'>*/}
            {/*        <Button onClick={handleSearch} type={"primary"}>搜索</Button>*/}
            {/*    </Col>,*/}
            {/*    <Col key='reset'>*/}
            {/*        <Button onClick={handleResetTableParams}>重置</Button>*/}
            {/*    </Col>*/}
            {/*    <Col span={24}>*/}
            {/*        <Upload fileList={fileList}*/}
            {/*                listType={'picture-card'}*/}
            {/*                onChange={(option) => handleChange(option.fileList)}*/}
            {/*                onPreview={(file) => showSvgIconPreviewModal(file.uid)}*/}
            {/*        >*/}
            {/*        </Upload>*/}
            {/*    </Col>*/}
            {/*</Row>*/}
            {/*<Table*/}
            {/*    {...config}*/}
            {/*    columns={[...previewColumns,{*/}
            {/*        title: '操作',*/}
            {/*        key: 'operation',*/}
            {/*        fixed: isMobile()?false:'right',*/}
            {/*        width: 100,*/}
            {/*        render: (value, record, index) => {*/}
            {/*            return <Button onClick={()=>showSvgIconPreviewModal(record.name)}>预览</Button>*/}
            {/*        }}]}*/}
            {/*    rowSelection={{*/}
            {/*        type: 'checkbox',*/}
            {/*        selectedRowKeys: fileList.map(item => item.uid),*/}
            {/*        onChange: (ids) => onChange?.(ids.join(',')),*/}
            {/*        getCheckboxProps: (record) => ({*/}
            {/*            disabled: !!((maxCount && fileList.length >= maxCount) && !fileList.map(item => item.uid).includes(record.name))*/}
            {/*        }),*/}
            {/*    }}*/}
            {/*    scroll={{x: '100%'}}*/}
            {/*    dataSource={dataSource}*/}
            {/*    loading={loading}*/}
            {/*    pagination={tableParams.pagination}*/}
            {/*    onChange={handleTableChange}*/}
            {/*/>*/}
            <SvgIconList
                header={(nodes) => {
                    return <>
                        {nodes}
                        <Col span={24}>
                            <Upload fileList={fileList}
                                    listType={'picture-card'}
                                    onChange={(option) => handleChange(option.fileList)}
                                    onPreview={(file) => showSvgIconPreviewModal(file.uid)}
                            >
                            </Upload>
                        </Col>
                    </>
                }}
                rowKey={'name'}
                rowSelection={{
                    type: 'checkbox',
                    selectedRowKeys: fileList.map(item => item.uid),
                    onChange: (ids,selectedRows) => onChange?.(ids.join(',')),
                    getCheckboxProps: (record) => ({
                        disabled: !!((maxCount && fileList.length >= maxCount) && !fileList.map(item => item.uid).includes(record.name))
                    }),
                }}

                operations={(nodes) => nodes[0]} operationWidth={90}
            />
        </Modal>
    </div>
}
