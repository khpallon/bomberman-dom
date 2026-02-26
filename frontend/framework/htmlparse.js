
    function addNewlinesBeforeTags(htmlString, entries, line) {

      if (htmlString.includes('/>')){
        var html = htmlString.replace('/>', '\n$&')
      } else {
        var html = htmlString.replace(/<[^>]*>/g, '\n$&')
      }
        let arr = html.split('\n')
        let newEntries = []
    
        for (let tag of arr) {
            if (tag.match(/^\s*$/g)) {
                continue
            } else {
                newEntries.push(tag)
            }
        }
    
        entries.splice(line, 1, ...newEntries)
        return entries
      

      
  }

    function tagFilter(line){

    
      if (line.match(/<\w+/g)){    // if its a html tag
        let tag = line.match(/<\w+/g)

        for (let i = 0; i < tag.length; i++){  // if line has many starting tags
          return (tag[i].replace('<', ""))
    
        }
    
      }
    
    }

    function attrFilter(line) {

      let obj = {}
      
       if (line.match(/([a-zA-Z-@]+)="([^"]*)"/g)){ // if attr
          let attrs = line.match(/([a-zA-Z-@]+)="([^"]*)"/g)
   
          for (let attr of attrs){
           let value = attr.match(/(?<==").*?(?=")/g) // attr value match
           let attrName = attr.match(/([a-zA-Z-@]+)(?=\s*=")/g) // attr name match

   
           obj[attrName] = value[0] 
          }
          return obj
       } else {
          return obj
       }
  }

  function HtmlParse(template){
    let obj = {
      tag: "",
      attrs: {},
      children: []
    }
    let layer = []
    let entries = template.split('\n')

    // everything with a tag will be put as a newline

    for (let line = 0; line < entries.length; line++) {
      if (entries[line].trim() < 1){
        entries.splice(line, 1)
        continue
      }
        if (entries[line].match(/<[^>]+>/g)) {  // is a tag
            if (entries[line].match(/<[^>]+>/g).length > 1 || entries[line].includes('/>')) { // there is more tags then 1 in one line
                entries = addNewlinesBeforeTags(entries[line], entries, line)
            }
        }
    }


    for (let line of entries) {

      let tag = tagFilter(line)
      let attrs = attrFilter(line)

      if (obj["tag"] === ""){
        obj = { tag: tag, attrs: attrs, children: []}
        layer.push(obj)
        continue
      }
    
     
      if (line.match(/<\/[^>]+>/g) || line.match(/\/>/g)){  // if tag has closing slash then it updates the layer array to include the closing slash
        layer.pop()
      } else {

        let newObject = {}

      if (line.match(/(?<=>).+/g)){
        let extraTag = line.match(/(?<=>).+/g)
        newObject = {tag: tag, attrs: attrs, children: extraTag}

      } else {
        newObject = {tag: tag, attrs: attrs, children: []}
      }
      
       

       layer[(layer.length)-1].children.push(newObject)

       layer.push(newObject)

      }
    }
    return obj
    }

    export default HtmlParse