// A local selection keeps the footer available without a network request.
(() => {
    const verses = [
        ['行到水穷处，坐看云起时。', '王维《终南别业》'],
        ['竹杖芒鞋轻胜马，谁怕？一蓑烟雨任平生。', '苏轼《定风波》'],
        ['海上生明月，天涯共此时。', '张九龄《望月怀远》'],
        ['明月松间照，清泉石上流。', '王维《山居秋暝》'],
        ['长风破浪会有时，直挂云帆济沧海。', '李白《行路难》'],
        ['山重水复疑无路，柳暗花明又一村。', '陆游《游山西村》']
    ];
    let current = Math.floor(Math.random() * verses.length);
    function render() {
        document.getElementById('poetryText').textContent = verses[current][0];
        document.getElementById('poetryAuthor').textContent = verses[current][1];
    }
    document.getElementById('poetryRefresh').addEventListener('click', () => {
        current = (current + 1) % verses.length;
        render();
    });
    render();
})();
