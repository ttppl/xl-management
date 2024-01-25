import {BaseFormItemPropsType, Nullable} from "../../types/commonTypes";
import {Editor} from '@tinymce/tinymce-react';

function RichTextEditor({value, onChange, ...rest}: BaseFormItemPropsType<Nullable<string>>) {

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
                'autosave', 'autoresize'
            ],
            toolbar: ['undo redo','code fullscreen', 
                'styles fontsize',
                'forecolor backcolor anchor',
                'align outdent indent',
                'removeformat',
                'help'].join(' | '),
            content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px } img {max-width:100% !important }',
            branding: false,
            // skin:'oxide-dark'
        }}
    />
}

export default RichTextEditor