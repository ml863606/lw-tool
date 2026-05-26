import { useMemo, useState } from "react";
import { buildTableCaption, buildTableDescription, normalizeChapter } from "../core/sql-table/formatter";
import { parseMySqlDdl } from "../core/sql-table/ddlParser";
import { exportTablesToWord } from "../core/sql-table/wordExporter";
import { TableSchema } from "../types/sql-table";

const defaultSql = `CREATE TABLE \`user_account\` (
  \`id\` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  \`username\` varchar(64) NOT NULL COMMENT '用户名',
  \`status\` tinyint NOT NULL DEFAULT 1 COMMENT '状态',
  \`created_at\` datetime DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户账号表';

CREATE TABLE \`user_profile\` (
  \`id\` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  \`user_id\` bigint NOT NULL COMMENT '用户ID',
  \`nickname\` varchar(64) DEFAULT NULL COMMENT '昵称',
  \`avatar\` varchar(255) DEFAULT NULL COMMENT '头像URL',
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户资料表';`;

export const SqlTableGenerator = () => {
  const [sqlText, setSqlText] = useState(defaultSql);
  const [chapter, setChapter] = useState("1");
  const [tables, setTables] = useState<TableSchema[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const hasResult = tables.length > 0;

  const handleGenerate = () => {
    try {
      const parsed = parseMySqlDdl(sqlText);
      setTables(parsed);
      setErrorMessage("");
    } catch (error) {
      setTables([]);
      setErrorMessage(error instanceof Error ? error.message : "SQL 解析失败");
    }
  };

  const handleReset = () => {
    setSqlText(defaultSql);
    setChapter("1");
    setTables([]);
    setErrorMessage("");
  };

  const handleExportWord = () => {
    try {
      exportTablesToWord(tables, normalizeChapter(chapter));
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "导出 Word 失败");
    }
  };

  const renderedTables = useMemo(
    () =>
      tables.map((table, index) => (
        <article key={table.tableName} className="three-line-table-card">
          <p className="table-description">{buildTableDescription(table)}</p>
          <h3>{buildTableCaption(table, chapter, index)}</h3>
          <table className="three-line-table">
            <thead>
              <tr>
                <th>字段名</th>
                <th>类型</th>
                <th>长度</th>
                <th>主键</th>
                <th>非空</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              {table.columns.map((column) => (
                <tr key={`${table.tableName}-${column.name}`}>
                  <td>{column.name}</td>
                  <td>{column.dataType}</td>
                  <td>{column.length ?? "-"}</td>
                  <td>{column.isPrimaryKey ? "Y" : ""}</td>
                  <td>{column.isNullable ? "N" : "Y"}</td>
                  <td>{column.comment ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      )),
    [chapter, tables]
  );

  return (
    <>
      <header className="toolbar">
        <div className="brand">三线表生成器</div>
        <div className="toolbar-actions">
          <button type="button" onClick={handleGenerate}>
            生成三线表
          </button>
          <button type="button" onClick={handleReset}>
            恢复示例
          </button>
          <button type="button" onClick={handleExportWord} disabled={!hasResult}>
            导出 Word
          </button>
        </div>
      </header>

      <section className="workspace sql-table-workspace">
        <section className="input-panel">
          <h2>MySQL DDL 输入</h2>
          <label className="chapter-field">
            <span>章节号</span>
            <input value={chapter} onChange={(event) => setChapter(event.target.value)} placeholder="例如：2" />
          </label>
          <textarea
            className="code-input sql-input"
            value={sqlText}
            onChange={(event) => setSqlText(event.target.value)}
            spellCheck={false}
          />
          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
        </section>

        <section className="table-preview-panel">
          <h2>三线表预览</h2>
          {hasResult ? (
            <div className="table-preview-list">
              <div className="a4-page">
                {renderedTables}
              </div>
            </div>
          ) : (
            <p className="placeholder-hint">请先粘贴 MySQL DDL 并点击“生成三线表”。</p>
          )}
        </section>
      </section>
    </>
  );
};
