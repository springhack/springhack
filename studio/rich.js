import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { Markdown } from '@tiptap/markdown'
import Image from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'

export function createRich(element, content, change, upload) {
  const editor = new Editor({
    element,
    content,
    contentType: 'markdown',
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      Markdown,
      Image.configure({ inline: true }),
      TableKit,
    ],
    editorProps: {
      handlePaste(view, event) {
        const file = event.clipboardData.files[0]
        if (!file?.type.startsWith('image/')) return false
        upload(file)
        return true
      },
    },
    onUpdate: ({ editor }) =>
      change(editor.getMarkdown().replace(/\{\{&lt;([^\n]*?)&gt;\}\}/g, '{{<$1>}}')),
  })
  return {
    destroy: () => editor.destroy(),
    image: (src) => editor.chain().focus().setImage({ src }).run(),
    command(key) {
      const chain = editor.chain().focus()
      if (key === 'Link') {
        const href = prompt('链接地址', editor.getAttributes('link').href || 'https://')
        if (href === null) return
        return href ? chain.extendMarkRange('link').setLink({ href }).run() : chain.unsetLink().run()
      }
      const actions = {
        Heading2: () => chain.toggleHeading({ level: 2 }),
        Bold: () => chain.toggleBold(),
        Italic: () => chain.toggleItalic(),
        Quote: () => chain.toggleBlockquote(),
        List: () => chain.toggleBulletList(),
        ListOrdered: () => chain.toggleOrderedList(),
        CodeXml: () => chain.toggleCodeBlock(),
        Table: () => chain.insertTable({ rows: 3, cols: 3 }),
      }
      actions[key]().run()
    },
  }
}
