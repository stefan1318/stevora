// Only the fixture labels need translating. The interface already has both languages.
const labels = {
 'Дневна':'Living room','Спалня':'Bedroom','Кухня':'Kitchen','Кабинет':'Office',
 'Антре':'Hallway','Баня':'Bathroom','Трапезария':'Dining room','Студио':'Studio',
 'Техническо помещение':'Utility room','Любимци':'Pets','Лампион':'Floor lamp',
 'Нощна лампа':'Bedside lamp','Настолна лампа':'Desk lamp','Климатик':'Air conditioner',
 'Аудио система':'Sound system','Телевизор':'TV','Колона':'Speaker','Монитор':'Monitor',
 'Щори':'Blinds','Осветление':'Lighting','Кафе машина':'Coffee machine','Вентилатор':'Fan',
 'Пендел':'Pendant light','Входна врата':'Front door','Камера':'Camera','Прахосмукачка':'Vacuum',
 'Температура':'Temperature','Термопомпа':'Heat pump','Подаваща вода':'Flow temperature',
 'Връщаща вода':'Return temperature','Мощност':'Power','БГВ · бойлер':'Hot water tank',
 'В резервоара':'Tank temperature','Режим':'Mode','Еко':'Eco','Подово · дневна':'Underfloor heating · living room',
 'Температура на пода':'Floor temperature','Влажност':'Humidity','Подово · спалня':'Underfloor heating · bedroom',
 'Смарт хранилка':'Pet feeder','Демо · Дай порция':'Demo · Dispense food','Оставаща храна':'Food left',
 'Порция':'Serving','Поилка':'Pet fountain','Ниво на водата':'Water level','Филтър':'Filter','дни':'days',
 'Котешка тоалетна':'Litter box','Демо · Цикъл на почистване':'Demo · Clean','Контейнер':'Bin',
 'Последен цикъл':'Last cycle','Електромер':'Grid meter','Фотоволтаици':'Solar panels',
 'Акумулатор':'Battery','Вятърна турбина':'Wind turbine','Батерия':'Battery','Хибриден инвертор':'Hybrid inverter',
 'Честота':'Frequency','Подадена е порция · Демо':'Food dispensed · Demo','Почистване · Демо':'Cleaning · Demo'
};
function english(state) {
 return JSON.parse(JSON.stringify(state, (key, value) =>
   typeof value === 'string' && Object.hasOwn(labels, value) ? labels[value] : value
 ));
}
