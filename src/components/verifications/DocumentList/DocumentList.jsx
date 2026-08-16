import Icon from "../../../icons/Icon.jsx";
import "./DocumentList.css";

export default function DocumentList({ documents }) {
  return (
    <ul className="doc-list">
      {documents.map((doc) => (
        <li key={doc.id} className={`doc-list__row ${doc.verified ? "is-verified" : "is-missing"}`}>
          <Icon name={doc.verified ? "checkCircle" : "alertCircle"} size={15} />
          <span className="doc-list__name" title={doc.note}>
            {doc.name}
          </span>
          <button type="button" className="doc-list__view">
            View
          </button>
        </li>
      ))}
    </ul>
  );
}
