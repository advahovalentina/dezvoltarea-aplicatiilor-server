(function () {
    if (typeof io === 'undefined') return;

    var socket = io();
    var panel = document.getElementById('notifications-panel');
    var list = document.getElementById('notifications');

    function refresh() {
        panel.hidden = list.children.length === 0;
    }

    function removeItem(item) {
        if (item.parentNode) item.parentNode.removeChild(item);
        refresh();
    }

    socket.on('courseCreated', function (data) {
        var item = document.createElement('div');
        item.className = 'notification';

        var line1 = document.createElement('div');
        line1.textContent = 'Добавлен новый курс: ' + data.title;

        var line2 = document.createElement('div');
        line2.textContent = 'Преподаватель: ' + data.teacher;

        var time = document.createElement('small');
        time.textContent = new Date(data.createdAt).toLocaleTimeString('ru-RU');

        var close = document.createElement('button');
        close.className = 'close';
        close.type = 'button';
        close.textContent = '×';
        close.addEventListener('click', function () { removeItem(item); });

        item.appendChild(close);
        item.appendChild(line1);
        item.appendChild(line2);
        item.appendChild(time);
        list.appendChild(item);
        refresh();

        setTimeout(function () { removeItem(item); }, 8000);
    });
})();
