import React  from 'react';

import { login } from '../services/Login';


class Login extends React.Component {
    state = {
        username: '',
        password: '',
    };
    constructor(props) {
        super(props);
        this.state = {
            username: '',
            password: '',
        };
    }

    setState = (state) => {
        this.state = state;
    };

    handleInputChange = (event) => {
        const { name, value } = event.target;
        this.setState({ [name]: value });
    };

    handleLogin = () => {
        const { username, password } = this.state;
        login(username, password)
            .then((response) => {
                console.log(response);
            })
            .catch((error) => {
                console.log(error);
            });
    };

    render() {
        return (
            <div>
                <h1>Login</h1>
                <input
                    type="text"
                    name="username"
                    value={this.state.username}
                    onChange={this.handleInputChange}
                />
                <input
                    type="password"
                    name="password"
                    value={this.state.password}
                    onChange={this.handleInputChange}
                />
                <button onClick={this.handleLogin}>Login</button>
            </div>
        );
    }
}

