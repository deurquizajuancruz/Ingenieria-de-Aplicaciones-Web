import { type SubmitEvent, useState } from 'react';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';

interface SearchBarProps {
    initialQuery: string;
    onSearch: (query: string) => void;
}

const SearchBar = ({ initialQuery, onSearch }: SearchBarProps) => {
    const [draft, setDraft] = useState(initialQuery);

    const submit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSearch(draft.trim());
    }

    return (
        <Form className="d-flex gap-2 mb-3" onSubmit={submit} role="search">
            <InputGroup>
                <InputGroup.Text className="bg-white">
                    <i className="bi bi-search"></i>
                </InputGroup.Text>
                <Form.Control
                    type="search"
                    placeholder="Buscar en los documentos..."
                    aria-label="Término de búsqueda"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    autoFocus
                />
            </InputGroup>
            <Button variant="primary" type="submit" className="px-4">Buscar</Button>
        </Form>
    );
}

export default SearchBar;
