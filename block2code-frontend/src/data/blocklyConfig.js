import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';

const BOOL_CHECK = 'CONDITION_BOOL';

export function defineCustomBlocks() {

  Blockly.Blocks['start_program'] = {
    init() {
      this.appendDummyInput().appendField('▶  Початок програми');
      this.setNextStatement(true, null);
      this.setDeletable(false);
      this.setMovable(true);
      this.setColour('#22d3a0');
      this.setTooltip('Звідси починається виконання програми');
    }
  };
  javascriptGenerator.forBlock['start_program'] = () => '';

  Blockly.Blocks['move_forward'] = {
    init() {
      this.appendDummyInput().appendField('Рухатись вперед');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4f9eff');
      this.setTooltip('Робот робить один крок вперед');
    }
  };
  javascriptGenerator.forBlock['move_forward'] = () => 'await __move();\n';

  Blockly.Blocks['move_backward'] = {
    init() {
      this.appendDummyInput().appendField('Рухатись назад');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4f9eff');
      this.setTooltip('Робот робить один крок назад');
    }
  };
  javascriptGenerator.forBlock['move_backward'] = () => 'await __moveBackwards();\n';

  Blockly.Blocks['turn_left'] = {
    init() {
      this.appendDummyInput().appendField('Повернути ліворуч');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#7b5cff');
      this.setTooltip('Робот повертається ліворуч');
    }
  };
  javascriptGenerator.forBlock['turn_left'] = () => 'await __turn("left");\n';

  Blockly.Blocks['turn_right'] = {
    init() {
      this.appendDummyInput().appendField('Повернути праворуч');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#7b5cff');
      this.setTooltip('Робот повертається праворуч');
    }
  };
  javascriptGenerator.forBlock['turn_right'] = () => 'await __turn("right");\n';

  Blockly.Blocks['if_condition'] = {
    init() {
      this.appendValueInput('COND')
        .setCheck(BOOL_CHECK)
        .appendField('Якщо');
      this.appendStatementInput('DO')
        .setCheck(null)
        .appendField('то:');
      this.appendStatementInput('ELSE')
        .setCheck(null)
        .appendField('інакше:');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#22d3a0');
      this.setTooltip('Виконує блоки «то» якщо умова істинна, інакше — блоки «інакше»');
    }
  };

  if (typeof window.__ifCounter === 'undefined') window.__ifCounter = 0;
  javascriptGenerator.forBlock['if_condition'] = (block) => {
    const varName = `__cond_${window.__ifCounter++}`;
    const condCode = javascriptGenerator.valueToCode(block, 'COND', 0) || 'false';
    const doCode   = javascriptGenerator.statementToCode(block, 'DO');
    const elseCode = javascriptGenerator.statementToCode(block, 'ELSE');
    return `const ${varName} = ${condCode};\nif (${varName}) {\n${doCode}} else {\n${elseCode}}\n`;
  };

  Blockly.Blocks['cond_wall_ahead'] = {
    init() {
      this.appendDummyInput().appendField('стіна попереду');
      this.setOutput(true, BOOL_CHECK);
      this.setColour('#f87171');
      this.setTooltip('Істина якщо прямо перед роботом стіна');
    }
  };
  javascriptGenerator.forBlock['cond_wall_ahead'] = () =>
    ['(await __isWallAhead())', 0];

  Blockly.Blocks['cond_free_ahead'] = {
    init() {
      this.appendDummyInput().appendField('шлях вільний');
      this.setOutput(true, BOOL_CHECK);
      this.setColour('#22d3a0');
      this.setTooltip('Істина якщо перед роботом немає стіни');
    }
  };
  javascriptGenerator.forBlock['cond_free_ahead'] = () =>
    ['(await __isFreeAhead())', 0];

  Blockly.Blocks['cond_laser_ahead'] = {
    init() {
      this.appendDummyInput().appendField('лазер попереду');
      this.setOutput(true, BOOL_CHECK);
      this.setColour('#a855f7');
      this.setTooltip('Істина якщо після кроку вперед клітина перед роботом буде під активним лазером (той самий момент, коли робот отримав би удар)');
    }
  };
  javascriptGenerator.forBlock['cond_laser_ahead'] = () =>
    ['(await __isLaserAhead())', 0];

  Blockly.Blocks['cond_edge_ahead'] = {
    init() {
      this.appendDummyInput().appendField('край поля попереду');
      this.setOutput(true, BOOL_CHECK);
      this.setColour('#fb923c');
      this.setTooltip('Істина якщо прямо перед роботом межа поля');
    }
  };
  javascriptGenerator.forBlock['cond_edge_ahead'] = () =>
    ['(await __isEdgeAhead())', 0];

  Blockly.Blocks['wait_step'] = {
    init() {
      this.appendDummyInput().appendField('Зачекати хід');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#a855f7');
      this.setTooltip('Робот пропускає один хід — лазер встигає перемкнутися');
    }
  };
  javascriptGenerator.forBlock['wait_step'] = () => 'await __wait();\n';

  Blockly.Blocks['say_print'] = {
    init() {
      this.appendDummyInput()
        .appendField('Сказати:')
        .appendField(new Blockly.FieldTextInput(''), 'TEXT');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#38bdf8');
      this.setTooltip('Надіслати текст (як printf / console.log) — на панелі біля воріт може знадобитися точний пароль');
    }
  };
  javascriptGenerator.forBlock['say_print'] = (block) => {
    const raw = block.getFieldValue('TEXT') ?? '';
    return `await __say(${JSON.stringify(String(raw))});\n`;
  };

  Blockly.Blocks['repeat_n'] = {
    init() {
      this.appendDummyInput()
        .appendField('Повторити')
        .appendField(new Blockly.FieldNumber(3, 1, 50), 'TIMES')
        .appendField('разів');
      this.appendStatementInput('DO').setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#fbbf24');
      this.setTooltip('Повторює блоки всередині N разів');
    }
  };
  javascriptGenerator.forBlock['repeat_n'] = (block) => {
    const times  = block.getFieldValue('TIMES');
    const doCode = javascriptGenerator.statementToCode(block, 'DO');
    // Use async-safe loop: for..of with Array to support await inside
    return `for (let __i = 0; __i < ${times}; __i++) {\n${doCode}}\n`;
  };

  Blockly.Blocks['while_loop'] = {
    init() {
      this.appendValueInput('COND')
        .setCheck(BOOL_CHECK)
        .appendField('поки');
      this.appendStatementInput('DO')
        .setCheck(null)
        .appendField('робити:');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#fbbf24');
      this.setTooltip('Цикл while: поки умова істинна, виконує вкладені блоки. Є захист від нескінченного циклу (~300 ітерацій).');
    }
  };
  if (typeof window.__whileCounter === 'undefined') window.__whileCounter = 0;
  javascriptGenerator.forBlock['while_loop'] = (block) => {
    const id = window.__whileCounter++;
    const condCode = javascriptGenerator.valueToCode(block, 'COND', 0) || 'false';
    const doCode = javascriptGenerator.statementToCode(block, 'DO');
    return (
      `let __wlg_${id} = 0;\n` +
      `while (__wlg_${id}++ < 300) {\n` +
      `  const __wlc_${id} = ${condCode};\n` +
      `  if (!__wlc_${id}) break;\n` +
      `${doCode}}\n`
    );
  };

  Blockly.Blocks['checkpoint_define'] = {
    init() {
      this.appendDummyInput()
        .appendField('Контрольна точка')
        .appendField(new Blockly.FieldTextInput('1'), 'NAME');
      this.appendStatementInput('STACK')
        .appendField('виконати:');
      this.setPreviousStatement(false);
      this.setNextStatement(false);
      this.setColour('#0ea5e9');
      this.setTooltip(
        'Ім\'я має збігатися з блоком «Відправитись на точку». Вклади сюди команди — вони виконаються, коли основна програма «відправить» сюди.',
      );
    },
  };
  javascriptGenerator.forBlock['checkpoint_define'] = () => '';

  Blockly.Blocks['checkpoint_goto'] = {
    init() {
      this.appendDummyInput()
        .appendField('Відправитись на точку')
        .appendField(new Blockly.FieldTextInput('1'), 'NAME');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#0ea5e9');
      this.setTooltip(
        'Те саме ім\'я, що у контрольної точки (наприклад 1). Спочатку виконаються блоки точки, потім програма продовжиться далі.',
      );
    },
  };
  javascriptGenerator.forBlock['checkpoint_goto'] = (block) => {
    const name = String(block.getFieldValue('NAME') ?? '').trim();
    return `await __runCheckpoint(${JSON.stringify(name)});\n`;
  };
}

export function generateRobotProgramCode(workspace) {
  if (typeof window !== 'undefined') {
    window.__ifCounter = 0;
    window.__whileCounter = 0;
  }
  javascriptGenerator.init(workspace);

  const parts = ['const __checkpointFns = Object.create(null);\n'];
  const checkpoints = workspace.getBlocksByType('checkpoint_define', false);
  for (const block of checkpoints) {
    const name = String(block.getFieldValue('NAME') ?? '').trim();
    if (!name) continue;
    const body = javascriptGenerator.statementToCode(block, 'STACK');
    parts.push(`__checkpointFns[${JSON.stringify(name)}] = async () => {\n${body}};\n`);
  }
  parts.push(
    'async function __runCheckpoint(__cpName) {\n',
    '  const __k = String(__cpName).trim();\n',
    '  const __fn = __checkpointFns[__k];\n',
    '  if (typeof __fn !== "function") throw new Error("UNKNOWN_CHECKPOINT");\n',
    '  await __fn();\n',
    '}\n',
  );

  const startBlocks = workspace.getBlocksByType('start_program', false);
  if (startBlocks.length === 0) return parts.join('');
  const chainStart = startBlocks[0].getNextBlock();
  if (!chainStart) return parts.join('');
  let chunk = javascriptGenerator.blockToCode(chainStart);
  if (typeof chunk !== 'string') chunk = '';
  return parts.join('') + javascriptGenerator.finish(chunk);
}

export const toolboxXml = `
<xml>
  <category name="Рух" colour="#4f9eff">
    <block type="move_forward"></block>
    <block type="move_backward"></block>
    <block type="turn_left"></block>
    <block type="turn_right"></block>
  </category>
  <category name="Цикли" colour="#fbbf24">
    <block type="repeat_n"><field name="TIMES">3</field></block>
    <block type="while_loop"></block>
  </category>
  <category name="Умови" colour="#22d3a0">
    <block type="if_condition"></block>
  </category>
  <category name="Дії" colour="#a855f7">
    <block type="wait_step"></block>
    <block type="say_print"><field name="TEXT"></field></block>
  </category>
  <category name="Оператори" colour="#f87171">
    <block type="cond_wall_ahead"></block>
    <block type="cond_free_ahead"></block>
    <block type="cond_laser_ahead"></block>
    <block type="cond_edge_ahead"></block>
  </category>
  <category name="Контрольні точки" colour="#0ea5e9">
    <block type="checkpoint_define">
      <field name="NAME">1</field>
    </block>
    <block type="checkpoint_goto">
      <field name="NAME">1</field>
    </block>
  </category>
</xml>
`;
