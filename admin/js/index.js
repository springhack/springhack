/*
 *  Author: SpringHack - springhack@live.cn
 *  Last modified: 2023-02-01 00:02:26
 *  Filename: admin/js/index.js
 *  Description: Created by SpringHack using vim automatically.
 */
// Inject github markdown css
CMS.registerPreviewStyle('/admin/css/markdown.css');

// Keep the CMS GitHub backend, but let the server handle OAuth.
document.addEventListener('click', (event) => {
  if (!event.target.closest?.('[class*="LoginButton"]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  location.assign('/api/auth/login');
}, true);

// Custom widget for filename
const FilenameWidgetControl = createClass({
  getInitialState: function() {
    FilenameWidgetControl.updateFilename = (filename) =>
        this.props.onChange(filename);
    return {};
  },
  render: function() {
    return h('input', {
      type: 'text',
      disabled: true,
      id: this.props.forID,
      value: this.props.value || (new URL(location.href)).hash.split('/').pop(),
      className: this.props.classNameWrapper
    });
  }
});
FilenameWidgetControl.updateFilename = () => {};
CMS.registerWidget('filename', FilenameWidgetControl, null, {properties: {}});

// Monitor title field change, update to filename
document.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement &&
      event.target.id.startsWith('title-field-')) {
    FilenameWidgetControl.updateFilename(
        pinyinUtil.getPinyin(event.target.value, '-', false, false));
  }
});
