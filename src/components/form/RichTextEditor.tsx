import {BaseFormItemPropsType, Nullable} from "../../types/commonTypes";
import {Editor} from '@tinymce/tinymce-react';
import {Editor as EditorInstance} from 'tinymce'

interface RichTextEditorPropsType{
    autoSize?:boolean
    encrypt?:boolean
}

function RichTextEditor({value, onChange,autoSize,encrypt}: BaseFormItemPropsType<Nullable<string>>&RichTextEditorPropsType) {

    /** 加密编辑器内容 */
    const encryptContent = (ed:EditorInstance)=>{
        const iframeDocument = ed.getContentAreaContainer().getElementsByTagName('iframe')[0].contentDocument
        if(iframeDocument) {
            const style:any = iframeDocument.body.style
            const  css:any = getComputedStyle(iframeDocument.body)
            const textSecurity = style['-webkit-text-security']||css['-webkit-text-security']
            style['-webkit-text-security'] = textSecurity === 'circle' ? 'none' : 'circle'
        }
    }

    return <Editor
        value={value || ''}
        onEditorChange={onChange}
        // onChange={(e,editor)=>onChange?.(editor.getContent())}
        tinymceScriptSrc={'./tinymce/tinymce.min.js'}
        // apiKey={'61i55z680p3kb09xtx0uxqesnaeneimh9mrb6v6j9mhvqv3t'}
        init={{
            min_height: 300,
            menubar: true,
            language: 'zh-Hans',
            plugins: [
                'preview', 'searchreplace', 'autolink', 'directionality',
                'visualblocks', 'visualchars', 'fullscreen', 'image', 'link',
                'template', 'code', 'codesample', 'table', 'charmap',
                'pagebreak', 'nonbreaking', 'anchor', 'insertdatetime',
                'advlist', 'lists', 'wordcount', 'help', 'emoticons',
                // 'autosave',
                autoSize?'autoresize':'',
            ],
            nonbreaking_force_tab: true,// nonbreaking配置：允许tab输入制表符
            toolbar: ['undo redo','code',
                'styles fontsize',
                'forecolor backcolor anchor',
                'align outdent indent',
                'removeformat','encrypt',
                'help','fullscreen'].join(' | '),
            content_style: `body { font-family:Helvetica,Arial,sans-serif; font-size:14px;${encrypt?'-webkit-text-security: circle;':''} } img {max-width:100% !important }`,
            branding: false,
            codesample_languages: [
                { text: 'bash', value: 'bash' },
                { text: 'HTML/XML', value: 'html' },
                { text: 'JavaScript', value: 'javascript' },
                { text: 'TypeScript', value: 'typescript' },
                { text: 'CSS', value: 'css' },
                { text: 'SCSS', value: 'scss' },
                { text: 'LESS', value: 'less' },
                // { text: 'PHP', value: 'php' },
                // { text: 'Ruby', value: 'ruby' },
                { text: 'Python', value: 'python' },
                { text: 'Java', value: 'java' },
                // { text: 'C', value: 'c' },
                // { text: 'C#', value: 'csharp' },
                // { text: 'C++', value: 'cpp' }
            ],
            setup:(ed)=>{
                ed.ui.registry.addButton('encrypt', {
                    icon: 'lock',
                    tooltip:'加密(ctrl+m)',
                    onAction: () => {
                        encryptContent(ed)
                    }
                })
            },
            init_instance_callback:function (editor){
                editor.shortcuts.add("ctrl+m", "encrypt", function() { //可多个初始化回调
                    encryptContent(editor)
                })
            }
            // skin:'oxide-dark'
        }}
    />
}

export default RichTextEditor
