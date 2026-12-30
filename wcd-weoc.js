//Object class to manipulate the loading status indicator
class wcdLoader {
    constructor(size) {
        this.size = size;
    }

    show(text = 'Loading...', element_header_id = document.querySelector('body')) {
        this.element = document.createElement("div");
        this.element.classList.add(this.size, 'wcdLoad');

        this.textElement = '';
        if (this.size == 'small') {
            this.textElement = document.createElement("div");
        } else {
            this.textElement = document.createElement("h1");
        }
        this.textElement.innerText = text;

        this.iconElement = document.createElement("div");
        this.iconElement.classList.add('loader');

        this.element.appendChild(this.iconElement);
        this.element.appendChild(this.textElement);

        if (this.size == 'small') {
            element_header_id.appendChild(this.element);
        } else {
            this.element.classList.add('d-flex', 'flex-column', 'align-items-center', 'justify-content-center');
            document.body.appendChild(this.element);
            document.body.classList.add('wcdIsLoading');
        }
    }
}

//Object class for tooltips
class wcdMouseTip {
    constructor({ hoverElement = false, content = false }) {
        if (!!hoverElement && content) {
            this.element = hoverElement;
            this.content = content;
            this.tipElement = wcd.mouseTip.element;

            this.element.addEventListener('mousemove', (event) => {
                this.tipElement.style.top = (event.pageY) + 'px';
                this.tipElement.style.left = (event.pageX + 15) + 'px';
            });

            this.element.addEventListener('mouseenter', ()=> {
                this.tipElement.innerHTML = this.content;
                this.tipElement.style.display = '';
            });

            this.element.addEventListener('mouseleave', ()=> {
                this.tipElement.style.display = 'none';
            });

            wcd.mouseTip.entities.push(this);
        }
    }
}

//Object class for searcher element
class wcdSearch {
    constructor({ searchElement = false, container = document.querySelector('body'), targetSelector = false, subTargetSelector = false, dataAttributes = [] }) {
        if (!!searchElement && targetSelector) {
            this.search = searchElement;
            this.container = container;
            this.targets = [];
            this.container.querySelectorAll(`${targetSelector}`).forEach(target => {
                let objTarget = {
                    element: target,
                    display: target.style.display,
                    values: []
                };
                if (!!target.innerText) objTarget.values.push(target.innerText.toLowerCase());
                if (!!target.value) objTarget.values.push(target.value.toLowerCase());
                dataAttributes.forEach(attName => {
                    if (!!target.dataset[attName]) objTarget.values.push(target.dataset[attName].toLowerCase());
                });
                if (!!subTargetSelector) {
                    let subTarget = target.querySelector(`${subTargetSelector}`);
                    if (!!subTarget) {
                        if (!!subTarget.value) objTarget.values.push(subTarget.value.toLowerCase());
                        dataAttributes.forEach(attName => {
                            if (!!subTarget.dataset[attName]) objTarget.values.push(subTarget.dataset[attName].toLowerCase());
                        });
                    }
                }
                this.targets.push(objTarget);
            });

            this.addSearcher();
        }
    }

    addSearcher() {
        this.searcher = document.createElement('input');
        this.searcher.type = 'text';
        this.searcher.placeholder = 'Search...';
        this.searcher.classList.add('form-control');
        this.searcher.classList.add(...this.search.classList);

        this.searcher.addEventListener('keyup', event => {
            this.apply();
        });
        this.search.appendChild(this.searcher);
    }

    apply() {
        this.targets.forEach(target => {
            let matched = false;
            target.values.some(value => {
                if (value.includes(this.searcher.value.toLowerCase())) {
                    matched = true;
                    return true;
                }
            });
            if (matched) {
                target.element.style.display = target.display;
            } else {
                target.element.style.setProperty('display', 'none', 'important');
            }
        });
    }
}

//TO BE COMPLETED - idea of an easier time usage, understanding how WebEOC's date times get handed back.
class wcdDates {
    constructor() {
        this.timezone = '';
    }
}

//WAYCDIS Deferred for use
class wcdDeferred {
  constructor() {
    let resolve,reject
    this.promise = new Promise((presolve, preject)=> {
      resolve = presolve;
      reject = preject;
    });
    this.promise.resolve = resolve;
    this.promise.reject = reject;
    return this.promise;
  }
}

//Modal
class wcdModal {
    constructor({ 
        type = 'info', 
        title = 'Example Title', 
        body = 'Example Body', 
        validate = false,
        cancelFunction = async () => Promise.resolve(),
        footer = false
     }) {
        this.state = new wcdDeferred();
        this.type = type;
        this.title = document.createElement('span');
        this.title.classList.add('modal-title');
        if (!!title) this.title.innerText = title;
        this.validate = validate;
        this.cancelFunction = cancelFunction;
        this.buttons = [];
        this.body = document.createElement('div');
        this.bodyForm = document.createElement('form');
        this.body.appendChild(this.bodyForm);
        if (body.constructor == String) {
            this.bodyForm.innerHTML = body;
        } else {
            this.bodyForm.appendChild(body);
        }
        this.body.classList.add('modal-body');
        
        this.modal = document.createElement('div');
        this.modal.classList.add('modal');

        this.dialog = document.createElement('div');
        this.dialog.classList.add('modal-dialog', 'modal-dialog-centered', 'modal-lg');

        this.content = document.createElement('div');
        this.content.classList.add('modal-content');

        this.header = document.createElement('div');
        this.header.classList.add('modal-header');

        this.dismiss = document.createElement('div');
        this.dismiss.setAttribute("role", "button");
        this.dismiss.classList.add("material-symbols-outlined");
        this.dismiss.innerText = 'close';

        this.header.appendChild(this.title);

        this.header.appendChild(this.dismiss);
        this.content.appendChild(this.header);
        
        this.content.appendChild(this.body);

        this.footer = document.createElement('div');
        this.footer.classList.add('modal-footer', 'd-flex', 'justify-content-end');
        this.content.appendChild(this.footer);

        if (this.type != 'action') {
            this.footer.classList.add('d-none');
        }

        this.dialog.appendChild(this.content);
        this.modal.appendChild(this.dialog);

        if (this.type == 'action') {
            if (!!footer) {
                footer.forEach(buttonProps => {
                    if (this.validate) buttonProps.validate = true;
                    this.addButton(buttonProps);
                });
            } else {
                this.addButton({});
            }
        }

        if (!wcd.modals) wcd.modals = [];
        wcd.modals.push(this);
    }

    async launch() {
        document.body.appendChild(this.modal);
        this.bsModal = new bootstrap.Modal(this.modal, {backdrop: 'static'});

        this.bsModal.show();

        this.modal.addEventListener('hidden.bs.modal', () => {
            this.bsModal.dispose();
            this.modal.remove();
        });

        document.querySelector('.modal-backdrop.show').addEventListener("click", async (e) => {
            await this.cancelFunction();
            this.state.reject(false);
            this.bsModal.hide();
        });

        wcd.makeDraggable(this.modal);

        this.dismiss.addEventListener("click", async () => {
            await this.cancelFunction();
            this.state.reject(false);
            this.bsModal.hide();
        });
        return this.state;
    }

    addButton({
        text = 'Example Title',
        color = 'primary',
        icon = false,
        validate = false,
        buttonFunction = async () => Promise.resolve()
    }) {
        let button = document.createElement('div');
        button.classList.add("btn", "btn-sm", "btn-outline-" + color, "d-flex", "align-items-center");
        let iconCode = '';
        if (!!icon) {
            iconCode = '<i class="material-symbols-outlined me-1">' + icon + '</i>';
        }
        button.innerHTML = iconCode + '<span>' + text + '</span>';
        button.addEventListener("click", async () => {
            if (validate === true && wcd.validateFormData(this.body) === false) {
                return false;
            } else {
                await buttonFunction();
                let bodyElement = this.body;
                this.state.resolve({ button: text, data: wcd.getFormData(bodyElement), body: bodyElement });
                this.bsModal.hide();
            }
        });
        this.buttons.push(button);
        this.footer.appendChild(button);
    }
}

//This is the main WAYCDIS WebEOC library. It has the base functions for interacting with WebEOC and allows for the creation of the "wcd" object to be used.
class wcdLibrary {
    constructor({ version = "Unknown" }) {
        this.version = version; //Sets a version of the library
        this.modules = {}; //Where WCD mods get stored by ID

        this.invalidFields = false; //A global array that shows what form fields were invalid
        this.originalData = {fields:{},files:{}}; //An object with all current form elements and their name and value into an object. Useful for determining values at load

        let params = new URLSearchParams(window.location.search);
        let queryParams = {};

        params.forEach((value, key) => {
            queryParams[key] = value;
        });

        // Sets various parameters based on the current WebEOC record to be used
        this.dataid = queryParams.dataid;
        this.pdf = queryParams.pdf == 'true' ? true : false;
        this.relateddataid = queryParams.relateddataid;
        this.viewid = queryParams.viewid;
        this.tableid = queryParams.tableid;
        this.uvid = queryParams.uvid;
        this.incidentid = queryParams.incidentid;
        this.asyncRequests = [];

        this.topCP = parent;
        let safeGuard = 0;
        let succeed = true;
        let env = 'nexus';

        while (this.topCP.location.href.indexOf('controlpanel.aspx') == -1 && this.topCP.location.href.indexOf('ui/tabs') == -1) {
            if (safeGuard >= 10) {
                succeed = false;
                break;
            }
            safeGuard += 1;
            this.topCP = this.topCP.parent;
        }

        if (this.topCP.location.href.indexOf('controlpanel.aspx') > -1) env = 'onprem';

        if (succeed) {
            if (env == 'onprem') {
                this.username = this.topCP.document.querySelector('#htmlUsername').innerText;
                this.positionname = this.topCP.document.querySelector('#role-switcher').innerText;
                this.incidentname = this.topCP.document.querySelector('#incident-switcher').innerText;
            } else {
                this.username = sessionStorage.key(0).split('_')[1];
                this.positionname = "";
                this.incidentname = "";
                //this.positionname = this.topCP.document.querySelector('.MuiAvatar-root').parentElement.getAttribute('aria-label').split('  ');
                //this.incidentname = this.topCP.document.querySelector('.MuiAvatar-root').parentElement.getAttribute('aria-label').split('  ');
            }
        } else {
            this.username = 'PDF';
            this.positionname = 'PDF';
            this.incidentname = 'PDF';
        }

        this.instanceName = window.location.pathname.split("/")[1]; //Will show the web app path on the default web site (ie, eoc7 by default)
        this.webeocURL =
            window.location.protocol +
            "//" +
            window.location.host +
            "/" +
            this.instanceName; //The main URL including instance name "http(s)://webeoc.domain.name/eoc7"
        this.bdURL = this.webeocURL + "/boards/boarddata.ashx"; //URL needed to pull board data
        this.apiURL = this.webeocURL + "/api/rest.svc/"; //URL of API service for endpoints

        document.addEventListener("DOMContentLoaded", () => {
            this.setBoardData(); //Will set additional board data on load
            if (wcd.dataid != '0') this.setOriginalData(); //Sets the original data on load
        });
    }

    //Adds a WCD module into this library
    addMod(module) {
        this.modules[module.id] = module;
    }

    //Refreshes originalData with everything on the screen or step supplied
    setOriginalData(element = document.querySelector('body')) {
        Object.assign(this.originalData, this.getFormData(element, true));
    }

    clearOriginalData(formData = false) {
        if (formData) {
            Object.keys(formData.fields).forEach(key => {
                delete this.originalData.fields[key];
            });
        } else {
            this.originalData = {fields:{},files:{}}
        }
    }

    parseJSON(jsonString) {
        return JSON.parse(jsonString, (key, value) => {
            if (value.constructor == String) {
                const dtTest = new Date(value);
                if (!isNaN(dtTest) && value == dtTest.toISOString()) {
                    return dtTest;
                } else {
                    return value;
                }
            } else {
                return value;
            }
        });
    }

    getAttachmentData(href) {
        return new Promise((resolve, reject) => {
            let attachObject = {};
            
            if (href.includes('&') && href.includes('=') && href.includes('?')) {
                let arrParams = href.split('?');
                arrParams = arrParams[1].split('&');
                arrParams.forEach(value=> {
                    if (value.split('=')[0] == 'fileid') {
                        attachObject.fileID = value.split('=')[1];
                    }
                });
                attachObject.url = href;
            } else {
                attachObject.fileID = wcd.originalData[href];
                attachObject.url = 'boardfile.aspx?fileid=' + attachObject.fileID + '&tableid=' + wcd.tableid + '&fieldname=' + href + '&viewid=' + wcd.viewid + '&dataid=' + wcd.dataid;
            }
            
            this.httpCall({
                type: 'HEAD',
                url: attachObject.url
            }).then(response=> {
                let content = response.getResponseHeader('Content-Disposition').replaceAll('"', '').replaceAll("'", "").split(';');
                let type = response.getResponseHeader('Content-Type');
                content.some(item=> {
                    if (item.indexOf('=') > -1) {
                        let prop = item.split('=')[0].trim();
                        let value = item.split('=')[1].trim();
                        if (prop == 'filename') {
                            attachObject.fileName = value;
                            return true;
                        }
                    }
                });
                attachObject.fileType = type;
            
                resolve(attachObject);
            });
        });
    }

    formatDT(date) {
        const formatter = new Intl.DateTimeFormat('en-US', { month: '2-digit', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
        return formatter.format(date);
    }

    //Utilizes bootstrap form validation to flag all elements
    validateFormData(element = document.querySelector('body')) {
        let passed = true;
        let arrFailedValidity = [];

        let arrNodeList = [];
        element.querySelectorAll('input:not([type=search]),textarea,select').forEach(formElement => {
            let isHidden = false;
            this.getHiddenElements(element).forEach(hiddenElement => {
                if (hiddenElement == formElement) isHidden = true;
            });
            //if ((!formElement.dataset.wcdHiddenCt || formElement.dataset.wcdHiddenCt == 0) && !!formElement.name) {
            if (!isHidden) {
                arrNodeList.push(formElement);
            }
        });

        arrNodeList.forEach(formElement => {
            if (!formElement.checkValidity()) {
                arrFailedValidity.push(formElement);
                if (passed) passed = false;
            }
        });

        if (passed) {
            element.querySelectorAll(".invalid-alert").forEach((ele) => {
                ele.style.setProperty('display', 'none', 'important');
            });
            this.invalidFields = false;
            element.classList.remove("invalid", "was-validated");
        } else {
            element.querySelectorAll(".invalid-alert").forEach((ele) => {
                ele.style.display = "block";
            });
            this.invalidFields = arrFailedValidity;
            element.classList.add("invalid", "was-validated");
        }
        return passed;
    }

    //Clear's the class that applies bootstrap's form validation
    clearFormValidation(element = document.querySelector('body')) {
        element.querySelectorAll(".invalid-alert").forEach((ele) => {
            ele.style.setProperty('display', 'none', 'important');
        });
        this.invalidFields = false;
        element.classList.remove("was-validated");
    }

    getHiddenElements(element = document.querySelector('body')) {
        return element.querySelectorAll('.wcdHidden input:not([type=search]),.wcdHidden textarea,.wcdHidden select')
    }

    //Gets any visible form elements in the element specified
    getVisibleFormFields(element = document.querySelector('body')) {
        let arrNodeList = [];
        element.querySelectorAll('input:not([type=search]):not([type=submit]),textarea,select').forEach(formElement => {
            if (!!formElement.name) {
                let isHidden = false;
                this.getHiddenElements().forEach(hiddenElement => {
                    if (hiddenElement == formElement) isHidden = true;
                });
                //if ((!formElement.dataset.wcdHiddenCt || formElement.dataset.wcdHiddenCt == 0) && !!formElement.name) {
                if (!isHidden) {
                    arrNodeList.push(formElement);
                }
            }
        });
        return arrNodeList;
    }

    //Gets all form elements, hidden or not in the element specified
    getAllFormFields(element = document.querySelector('body')) {
        let arrNodeList = [];
        element.querySelectorAll('input:not([type=search]):not([type=submit]),textarea,select').forEach(formElement => {
            if (!!formElement.name) {
                arrNodeList.push(formElement);
            }
        });
        return arrNodeList;
    }

    //Parses elements and acquires form data from them. Will be an object with "fields" and "folders" properties
    getFormData(element = document.querySelector('body'), allFields = false) {
        let dataObject = {};
        let webeocFields = ['CSRFToken', 'files', 'positionid', 'userid', 'viewtype', 'we_incidentname', '_webeoc_hash_save', 'dataid', 'pluginrecordid', 'cmdSave', 'textFieldForIECompatibility', '_weoc_savebuttonredirect', 'board', 'table', 'view'];

        let arrFormElements = [];
        let objFiles = {};

        if (allFields) {
            arrFormElements = this.getAllFormFields(element);
        } else {
            arrFormElements = this.getVisibleFormFields(element);
        }

        arrFormElements.forEach(formElement => {
            if (webeocFields.indexOf(formElement.name) == -1 && !formElement.classList.contains('ignoreField')) {
                let value = null;
                switch (formElement.tagName.toLowerCase()) {
                    case 'input':
                        switch (formElement.type.toLowerCase()) {
                            case 'number':
                                if (!!formElement.value) value = formElement.value;
                                break;
                            case 'checkbox':
                                if (formElement.checked) value = formElement.value;
                                break;
                            case 'radio':
                                if (formElement.checked) value = formElement.value;
                                break;
                            case 'file':
                                if (formElement.files.length > 0) {
                                    objFiles[formElement.name] = formElement.files[0];
                                    value = 'file';
                                } else if (!this.originalData && !!document.querySelector('input[name="' + formElement.name + '_webeoc_existingid"]')) {
                                    value = document.querySelector('input[name="' + formElement.name + '_webeoc_existingid"]').value.split('-')[0];
                                } else if (!!wcd.files && !!wcd.files.getFile(formElement.name) && !!wcd.files.getFile(formElement.name).originalFile && !wcd.files.getFile(formElement.name).loaded) {
                                    value = '0';
                                } else if (!!this.originalData && !!this.originalData[formElement.name + '_webeoc_existingid']) {
                                    value = '0';
                                } else {
                                    value = 'file';
                                }
                                break;
                            default:
                                if (!!formElement.value) value = formElement.value;
                                break;
                        }
                        break;
                    case 'textarea':
                        if (!!formElement.value) value = formElement.value;
                        break;
                    case 'select':
                        let arrValues = [];
                        if (formElement.hasAttribute('multiple')) {
                            formElement.querySelectorAll('option:checked').forEach(option => {
                                if (!!(option.value ? option.value : option.innerText)) arrValues.push(option.value ? option.value : option.innerText);
                            });
                        } else {
                            if (!!formElement.value) arrValues.push(formElement.value);
                        }
                        if (arrValues.length > 0) value = arrValues.join(',');
                        break;
                }
                if (!dataObject[formElement.name] && value !== 'file') {
                    dataObject[formElement.name] = value;
                } else if (!!dataObject[formElement.name] && value !== 'file' && !!value) {
                    dataObject[formElement.name] += `,${value}`;
                }
            }
        });

        return { fields: dataObject, files: objFiles };
    }

    getChangedArrayValues(arrPrior = [], arrCurrent = []) {
        let changes = {
            addedValues: arrCurrent.filter(item => !arrPrior.includes(item))
        };
        changes.removedValues = arrPrior.filter(item => !arrCurrent.includes(item));

        return {changes};
    }

    //Gets values that are different from originalData from the formdata handed to it
    getChangedValues(formData = this.getFormData(document.querySelector('body')), currentData = this.originalData) {
        let dataObject = {};
        Object.keys(currentData.fields).forEach(key => {
            if (!!formData.fields[key]) {
                let value = currentData.fields[key];
                if ((formData.fields[key] && (formData.fields[key] != value || this.dataid == 0))) {
                    dataObject[key] = formData.fields[key];
                    delete formData.fields[key];
                } else if (!formData.fields[key] && (!!value)) {
                    let newValue = null;
                    let field = document.querySelector('*[name="' + key + '"]');
                    if (field.hasAttribute('type') && field.getAttribute('type') == 'number') {
                        newValue = '0';
                    }
                    dataObject[key] = newValue;
                } else {
                    delete formData.fields[key];
                }
            }
        });
        Object.keys(formData.fields).forEach(key => {
            if ((formData.fields[key] != currentData.fields[key])) {
                dataObject[key] = formData.fields[key];
            }
        })
        return { fields: dataObject, files: formData.files };
    }

    //Modular JS call to emulate the idea behind jQuery's AJAX
    async httpCall({
        type,//POST, GET, DELETE...
        url,
        data = false,
        user = false,
        pass = false,
        contentType = false,
        headers = false,
        dom = false
    } = {}) {
        let call = new Promise((resolve, reject) => {
            try {
                let xhr = new XMLHttpRequest();
                if (user) {
                    xhr.open(type, url, true, user, pass);
                } else {
                    xhr.open(type, url, true);
                }

                if (contentType) xhr.setRequestHeader("Content-Type", contentType);
                if (!!headers) {
                    for (let key in headers) {
                        xhr.setRequestHeader(key, headers[key]);
                    }
                }

                if (dom) xhr.responseType = "document";

                xhr.onload = () => {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        resolve(xhr);
                    } else {
                        reject({
                            status: xhr.status,
                            text: xhr.statusText
                        });
                    }
                };

                xhr.onerror = () => reject(new Error("HTTP error"));

                if (type == "POST") {
                    xhr.send(data);
                } else {
                    xhr.send();
                }
            } catch (err) {
                reject({
                    status: err.code,
                    text: err.message
                });
            }

        });
        this.asyncRequests.push(call);
        return call;
    }

    async apiCall({ endpoint, data = false, filter = false, attachment = false, dataProp = true, headers = {} } = {}) {
        headers = new Headers(headers);

        let type = data || filter || attachment ? "POST" : "GET";
        let body = false;

        if (type == "POST") {
            if (attachment) {
                body = attachment;
            } else {
                headers.append("Content-Type", "application/json");
                if (data && dataProp) {
                    body = JSON.stringify({ data: JSON.stringify(data) });
                } else if (data && !dataProp) {
                    body = JSON.stringify(data);
                } else if (filter) {
                    if (filter.constructor === String) {
                        body = JSON.stringify({ viewFilter: filter });
                    } else {
                        body = JSON.stringify({ customFilter: filter })
                            .replace("<", "&lt;")
                            .replace("&", "&amp;");
                    }
                }
            }
        }

        let request;

        if (!!body) {
            request = new Request(this.apiURL + endpoint, {
                method: type,
                headers: headers,
                body: body
            });
        } else {
            request = new Request(this.apiURL + endpoint, {
                method: type,
                headers: headers
            });
        }

        return fetch(request).then(async response => {
            if (!response.ok) {
                let bodyContent = await response.text();
                let error = new Error(bodyContent);
                error.code = response.status;
                return Promise.reject(error);
            } else {
                if (!!response.headers.get('content-type') && response.headers.get('content-type').startsWith('application/json')) {
                    return Promise.resolve(response.json())
                } else {
                    return Promise.resolve(response.body)
                }
            }
        }).catch(e => {
            return Promise.reject(e);
        });
    }

    objToFormData(obj) {
        let formData = new FormData();
        Object.keys(obj).forEach(key => {
            formData.append(key, obj[key]);
        });
        return formData;
    }

    objToQueryString(obj) {
        return new URLSearchParams(obj).toString();
    }

    async reloadElement(elementID = false) {
        if (elementID) {
            let objURLQS = this.objToQueryString({
                command: 'DATA',
                dataid: this.dataid,
                incidentid: this.incidentid,
                uvid: this.uvid,
                relateddataid: this.relateddataid,
                tableid: this.tableid,
                viewid: this.viewid
            });
            try {
                let response = await this.httpCall({
                    type: 'GET',
                    url: this.bdURL + '?' + objURLQS,
                    dom: true
                });
                let newDocument = response.responseXML;
                if (elementID.constructor == String) {
                    elementID = [elementID];
                }
                elementID.forEach(id => {
                    let newElement = newDocument.querySelector('#' + id);
                    let oldElement = document.querySelector('#' + id);
                    let oldParent = oldElement.parentNode;
                    oldElement.insertAdjacentElement('beforebegin', newElement);
                    oldElement.remove();
                    //oldElement.outerHTML = newElement.outerHTML;
                    if (!!wcd.files) {
                        wcd.files.addFiles(oldParent.querySelector('#' + id));
                    }
                    if (!!wcd.select) {
                        wcd.select.addSelects(oldParent.querySelector('#' + id));
                    }
                    console.log('Finished Reload.');
                });
                return Promise.resolve(true);
            } catch (e) {
                return Promise.reject('Failed to load page. ' + e);
            }
        } else {
            return Promise.reject('No ID specified. ' + e);
        }
    }

    async buildModal(object = {}) {
        let modal = new wcdModal(object);
        return modal.launch();
    }

    removeRestore(element = false) {
        let action = 'remove'; //[remove] or [restore]
        let view = false; //view name
        let removeField = false; //field name used for removed
        let dataid = false; //data id of the record
        let refreshID = false; //OPTIONAL: id of element to refresh after
        let name = ''; //OPTIONAL: the name of the particular record to identify it
        let type = 'Record';
        if (element) {
            if (!!element.dataset.rraction) {
                action = element.dataset.rraction;
            } else if (element.innerText.toLowerCase().indexOf('delete') != -1) {
                action = 'remove';
            } else if (element.innerText.toLowerCase().indexOf('history') != -1) {
                action = 'restore';
            }

            if (!!element.dataset.rrview) {
                view = element.dataset.rrview;
            }

            if (!!element.dataset.rrfield) {
                removeField = element.dataset.rrfield;
            }

            if (!!element.dataset.rrdataid) {
                dataid = element.dataset.rrdataid;
            }

            if (!!element.dataset.rrrefresh) {
                refreshID = element.dataset.rrrefresh;
            }

            if (!!element.dataset.rrname) {
                name = element.dataset.rrname;
            }

            if (!!element.dataset.rrtype) {
                type = element.dataset.rrtype;
            }

            let properAction = action.charAt(0).toUpperCase() + action.slice(1);
            let color = 'danger';

            if (action == 'restore') {
                color = 'success';
            }

            let message = '<div>Are you sure you would like to ' + action + ' this ' + type + '?</div><div>' + name + ' </div>';

            if (!!element.dataset.rrmessage) {
                message = element.dataset.rrmessage;
            }

            this.buildModal({ type: 'action', title: properAction + ' ' + type, body: message, footer: [{ text: 'Confirm', color: color, icon: 'check' }] }).then(response => {
                if (response.button == 'Confirm') {
                    this.loading.large.show('Updating record...');
                    let data = {};
                    data[removeField] = '0';
                    if (action == 'remove') {
                        data[removeField] = '1';
                    }

                    this.apiCall({ endpoint: "board/" + this.board + "/input/" + view + "/" + dataid, data: data }).then(() => {
                        if (!!parent.pageBoard) {
                            if (refreshID) {
                                this.loading.hide();
                                parent.pageBoard.BoardMgr.ReloadElement(refreshID);
                            } else {
                                parent.pageBoard.InternalReload();
                            }
                        }
                    });
                }
            });
        }
    }

    formatCurrency(amount, locale = 'en-US', currency = 'USD') {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: currency,
        }).format(amount);
    }

    makeDraggable(modalElement, droppableElements = false, dropCallBack = false) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

        const dragMouseDown = (e) => {
            pos3 = e.clientX;
            pos4 = e.clientY;

            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }
        const elementDrag = (e) => {
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;

            modalElement.style.top = (modalElement.offsetTop - pos2) + "px";
            modalElement.style.left = (modalElement.offsetLeft - pos1) + "px";
        }
        const closeDragElement = () => {
            if (dropCallBack && droppableElements) {
                dropCallBack(droppableElements);
                document.onmouseup = null;
                document.onmousemove = null;
            }
            document.onmouseup = null;
            document.onmousemove = null;
        }

        if (modalElement.querySelector('.modal-header')) {
            modalElement.querySelector('.modal-header').onmousedown = dragMouseDown;
        } else {
            modalElement.onmousedown = dragMouseDown;
        }
    }

    saveCurrentRecord(data, saveFunction = () => Promise.resolve(true)) {
        return saveFunction().then(async (response) => {
            let url = this.dataid == '0'
                ? "board/" + this.board + "/input/" + this.view
                : "board/" + this.board + "/input/" + this.view + "/" + this.dataid;

            let arrPromises = [];

            const updateRecord = async() => {
                return this.apiCall({
                    endpoint: url,
                    data: data.fields
                }).then(results => {
                    Object.keys(data.fields).forEach(key => {
                        if (data.fields[key] == 0) {
                            if (!!wcd.files) {
                                let fileInput = wcd.files.getFile(key);
                                if (!!fileInput) {
                                    fileInput.originalFile = false;
                                }
                            }
                        }
                    });
                    return results;
                });
            };

            if (this.dataid == '0') {
                let recordID = await updateRecord();
                this.dataid = recordID;
                if (!!parent.pageBoard) parent.pageBoard.BoardMgr.setRecordID(recordID);

                let viewlinks = [];
                document.querySelectorAll('a').forEach((ele) => {
                    if (!!ele.getAttribute('onclick') && ele.getAttribute('onclick').indexOf('parent.pageBoard.BoardMgr.OpenRelatedView') > -1) {
                        viewlinks.push(ele);
                    }
                });

                viewlinks.forEach((ele) => {
                    let firsthalf = ele.getAttribute('onclick').split('parent.pageBoard.BoardMgr.OpenRelatedView')[0];
                    let secondhalfsplit = ele.getAttribute('onclick').split('parent.pageBoard.BoardMgr.OpenRelatedView')[1].split(',');
                    secondhalfsplit[2] = "'" + recordID + "'";
                    let secondhalf = secondhalfsplit.join(',');
                    ele.setAttribute('onclick', firsthalf + 'parent.pageBoard.BoardMgr.OpenRelatedView' + secondhalf);
                });
            } else {
                arrPromises.push(updateRecord());
            }

            Object.keys(data.files).forEach(key => {
                let formData = new FormData();
                formData.append('', data.files[key]);
                arrPromises.push(this.apiCall({
                    endpoint: 'board/' + this.board + '/input/' + this.view + '/' + this.dataid + '/attachments/' + key,
                    attachment: formData
                }).then(result => {
                    wcd.files.getFile(key).originalFile = true;
                }));
            });

            return Promise.all(arrPromises);
        });
    }

    setBoardData() {
        let boardComment = document.querySelector("html").childNodes[0];

        if (boardComment.nodeType == 8) {
            let tempData = boardComment.data.split("\n");
            this.view = tempData[2].split(":")[1].trim();
            this.table = tempData[3].split(":")[1].trim();
            this.board = tempData[1].split(":")[1].trim();
        }
    }

    hide(passedEle, method = 'instant', stepChange = false) {
        let arrElement = [];

        if (passedEle.constructor == NodeList) {
            arrElement = passedEle;
        } else {
            arrElement.push(passedEle);
        }

        arrElement.forEach(element => {
            if (!!element.dataset.wcdTransit) {
                setTimeout(() => {
                    (() => {
                        wcd.hide(element, method, stepChange);
                    })();
                }, 250);
            } else {
                if (!stepChange) {
                    element.classList.add('wcdHidden');
                }
                if (method != 'instant') {
                    element.dataset.wcdTransit = true;
                    element.dataset.wcdBodyHeight = element.clientHeight + 'px';
                    element.dataset.wcdMaxHeight = element.style.maxHeight;
                    element.dataset.wcdTransition = element.style.transition;
                    element.dataset.wcdOverflow = element.style.overflow;
                    element.style.overflow = 'hidden';
                    setTimeout(() => {
                        (() => {
                            element.style.maxHeight = '0px';
                            delete element.dataset.wcdTransit;
                        })();
                    }, 250);
                }
                if (!element.dataset.wcdDisplay && !!element.style.display && element.style.display != 'none') {
                    element.dataset.wcdDisplay = element.style.display;
                }
                element.dataset.wcdMethod = method;
                switch (method) {
                    case 'fade':
                        element.style.transition = 'opacity 0.25s ease-out';
                        element.dataset.wcdOpacity = element.style.opacity;
                        element.style.opacity = '0';
                        break;
                    case 'collapse':
                        element.style.transition = 'max-height 0.25s ease-out';
                        element.dataset.wcdMaxHeight = element.style.maxHeight;
                        element.style.maxHeight = '0px';
                        break;
                    default:
                        element.style.setProperty('display', 'none', 'important');
                        break;
                }
                this.getHiddenElements(element).forEach(hiddenElement=> {
                    if (!Object.hasOwn(hiddenElement.dataset, 'disabled')) hiddenElement.dataset.disabled = hiddenElement.disabled;
                    if (!hiddenElement.disabled) hiddenElement.disabled = true;
                });
            }
        });
    }

    show(passedEle, stepChange = false) {
        let arrElement = [];

        if (passedEle.constructor == NodeList) {
            arrElement = passedEle;
        } else {
            arrElement.push(passedEle);
        }

        arrElement.forEach(element => {
            if (!!element.dataset.wcdTransit) {
                setTimeout(() => {
                    (() => {
                        wcd.show(element, stepChange);
                    })();
                }, 250);
            } else {
                if (!stepChange) {
                    element.classList.remove('wcdHidden');
                }
                let methodOption = (!!element.dataset.wcdMethod) ? element.dataset.wcdMethod : 'instant';
                if (methodOption != 'instant') {
                    element.style.overflow = element.dataset.wcdOverflow;
                    element.dataset.wcdTransit = true;
                    if (element.dataset.wcdMethod != 'collapse') {
                        element.style.maxHeight = element.dataset.wcdMaxHeight;
                    }
                    setTimeout(() => {
                        (() => {
                            element.style.transition = element.dataset.wcdTransition;
                            element.style.maxHeight = element.dataset.wcdMaxHeight;
                            delete element.dataset.wcdTransit;
                        })();
                    }, 250);
                }
                switch (methodOption) {
                    case 'fade':
                        element.style.opacity = element.dataset.wcdOpacity;
                        break;
                    case 'collapse':
                        element.style.maxHeight = element.dataset.wcdBodyHeight;
                        break;
                    default:
                        if (!!element.dataset.wcdDisplay) {
                            element.style.display = element.dataset.wcdDisplay;
                        } else {
                            element.style.display = null;
                        }
                        break;
                }
            }
            this.getVisibleFormFields(element).forEach(visibleElement=> {
                if (Object.hasOwn(visibleElement.dataset, 'disabled')) {
                    if (visibleElement.dataset.disabled == 'false') {
                        visibleElement.disabled = false;
                        delete visibleElement.dataset.disabled;
                    }
                }
            });
        });
    }

    getBoardData() {
        return {
            board: this.board,
            view: this.view,
            table: this.table,
        };
    }
}

/*** Event Listeners ***/
var wcd = new wcdLibrary({
    version: "0.1",
});

let eleTip = document.createElement('div');
eleTip.classList.add('wcdTip');
eleTip.style.position = 'absolute';
eleTip.style.display = 'none';

wcd.mouseTip = {
    element: eleTip,
    entities: []
}

wcd.addMod({
    id: "loading",
    name: "WAYCDIS Load Screen",
    version: "0.1",
    small: {},
    fullscreen: {},
    
    initLoaders() {
        wcd.loading = {
            large: new wcdLoader('large'),
            small: new wcdLoader('small'),

            hide() {
                if (!!wcd.loading.small.element) {
                    wcd.loading.small.element.remove();
                }
                if (!!wcd.loading.large.element) {
                    wcd.loading.large.element.remove();
                }
                document.body.classList.remove('wcdIsLoading');
            }
        };
    }
});

wcd.addMod({
    id: "search",
    name: "WAYCDIS Search",
    entities: [],
    version: "0.1",

    addSearch({search = false, container = document.querySelector('body'), targets = false, subTarget = false, dataAttributes = []}) {
        if (!!search && !!targets) {
            this.entities.push(new wcdSearch(
                { searchElement: search, container: container, targetSelector: targets, subTargetSelector: subTarget, dataAttributes: dataAttributes }
            ));
        }
    },

    initSearches(element = document) {
        element.querySelectorAll('.wcd-search').forEach(search => {
            let container = document.querySelector('body');
            let targets = false;
            let subTarget = false;
            let dataAttributes = [];

            if (!!search.dataset.wcdContainer) container = document.querySelector(search.dataset.wcdContainer);
            if (!!search.dataset.wcdTargets) targets = search.dataset.wcdTargets;
            if (!!search.dataset.wcdSubTarget) subTarget = search.dataset.wcdSubTarget;
            if (!!search.dataset.wcdDataAttributes) dataAttributes = search.dataset.wcdDataAttributes.split(' ');
            this.addSearch({search, container, targets, subTarget, dataAttributes});
        });
    }
});

document.addEventListener("DOMContentLoaded", () => {
    if (wcd.pdf) {
        document.querySelectorAll('.container').forEach(container=> {
            container.classList.remove('container').add('container-fluid');
        });
    }
    wcd.modules['loading'].initLoaders();
    wcd.modules['search'].initSearches();
    document.querySelectorAll('.wcdHidden').forEach(element => {
        wcd.hide(element);
    });

    document.body.appendChild(wcd.mouseTip.element);
});