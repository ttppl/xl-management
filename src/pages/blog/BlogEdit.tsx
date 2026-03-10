import React, {useEffect, useRef} from 'react';
import {Button, Col, Form, Input, Row} from "antd";
import FormItem from "antd/es/form/FormItem";
import {baseBlogRequest, BlogType} from "../../request/blogRequest";
import ColumnBooleanSelector from "../../components/form/ColumnBooleanSelector";
import ParaOptionSelect from "../../components/form/ParaOptionSelect";
import {getColSpan} from "../../utils/antdUtil";
import {useParams} from "react-router-dom";
import {showFailMessage, showSuccessMessage} from "../../utils/message";
import FileUploader from "../../components/form/FileUploader";
import QuillEditor from "../../components/form/quillEditor";

function BlogEdit() {
    const editorRef = useRef<QuillEditor.QuillEditorRef>(null);
    const labelCol = {span: 6}
    const [form] = Form.useForm<BlogType>()

    const param = useParams()

    useEffect(() => {
        if (param.id) {
            baseBlogRequest.getById(param.id).then(res => {
                if (res.success) {
                    form.setFieldsValue(res.data)
                } else {
                    showFailMessage(`ID[${param.id}]对应数据未找到！`)
                }
            })
        }
    }, [form, param.id])

    const handleReset = () => {
        form.resetFields()
    }

    const handleSubmit = () => {
        form.validateFields().then((blog) => {
            blog.htmlText = editorRef.current?.getHtmlContent()||''
            blog.delta = JSON.stringify(editorRef.current?.getDeltaContent()||'')
            if (blog.id) {
                baseBlogRequest.modify(blog).then(res => {
                    if (res.success) {
                        showSuccessMessage('修改成功！')
                    } else {
                        showFailMessage(res.msg || '修改失败！')
                    }
                })
            } else {
                baseBlogRequest.add(blog).then(res => {
                    if (res.success) {
                        showSuccessMessage('添加成功！')
                        form.setFieldValue(['id'], res.data.model.id)
                    } else {
                        showFailMessage(res.msg || '添加失败！')
                    }
                })
            }
        })
    }

    const headerColSpan = getColSpan(2, 2, 1, 1)

    const colSpan = getColSpan(4, 3, 2, 1)

    return <div>
        <Row justify={"space-between"}
             style={{
                 padding: '20px 0',
             }}>
            <Col>
                <h2 style={{marginLeft: '16px'}}>博客编辑</h2>
            </Col>
        </Row>
        <Form form={form} labelCol={{flex: '50px 0 0'}} initialValues={{id: param?.id || ''}}>
            <Row gutter={20} wrap={true} justify={"start"}>
                <Col {...headerColSpan}>
                    <FormItem name={'id'} label={'ID'}>
                        <Input disabled={true} placeholder={'ID自动生成，不可编辑'}/>
                    </FormItem>
                </Col>
                <Col {...headerColSpan}>
                    <FormItem name={'title'} label={'标题'} rules={[{required: true, message: '标题不能为空'}]}>
                        <Input placeholder={'请输入标题'}/>
                    </FormItem>
                </Col>
            </Row>
            <Row gutter={18} wrap={true} style={{marginTop: '20px'}}>
                <Col {...colSpan}>
                    <FormItem name={'type'} label={'类型'}>
                        <ParaOptionSelect
                            placeholder={'请选择类型'}
                            optionPara={'blog_type_options'}/>
                    </FormItem>
                </Col>
                <Col {...colSpan}>
                    <FormItem name={'tags'} label={'标签'}>
                        <ParaOptionSelect
                            mode={"multiple"}
                            placeholder={'请选择标签'}
                            enableAdd={true}
                            optionPara={'blog_tag_options'}/>
                    </FormItem>
                </Col>
                <Col {...colSpan}>
                    <FormItem name={'isPublic'} label={'发布'}>
                        <ColumnBooleanSelector/>
                    </FormItem>
                </Col>
                <Col {...colSpan}>
                    <FormItem labelCol={labelCol} name={'img'} label={'图片'}>
                        <FileUploader listType="picture-card" maxCount={1} data={{type: 'blogUpload'}}/>
                    </FormItem>
                </Col>
            </Row>
            <FormItem name={'htmlText'} noStyle={true}>
                <QuillEditor height={'300px'} ref={editorRef}/>
                {/*<RichTextEditor/>*/}
            </FormItem>
        </Form>
        <Row gutter={10} justify={"center"} style={{
            padding:'40px 0'
        }}>
            <Col><Button onClick={handleReset}>重置</Button></Col>
            <Col><Button type={"primary"} onClick={handleSubmit}>提交</Button></Col>
        </Row>
    </div>
}


export default BlogEdit
