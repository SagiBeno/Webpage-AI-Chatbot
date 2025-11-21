// npm i cors react-markdown @radix-ui/themes @radix-ui/react-icons
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Flex, Box, Text, TextField, IconButton, Spinner, ScrollArea, Strong } from "@radix-ui/themes";
import { PaperPlaneIcon, PersonIcon, DesktopIcon } from "@radix-ui/react-icons";
//import './App.css';
import groqApiKey from './groqkey';

export default class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      conversation: {
        model: 'llama-3.1-8b-instant',
        messages: [],
      },
      question: '',
    };

    this.messagesRef = React.createRef();
  }

  componentDidUpdate(prevProps, prevState) {
    const prevLen = prevState.conversation.messages.length;
    const currLen = this.state.conversation.messages.length;

    if (prevLen !== currLen) {
      const container = this.messagesRef.current;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }
  }

  sendQuestion = () => {
    //console.log('sendQuestion state', this.state);
    const question = this.state.question;
    //console.log('sendQuestion question', question);

    if (!question.trim()) return;
    else {
        const requestBodyObj = {
          messages: [
            ...this.state.conversation.messages,
            {
              role: 'user',
              content: question
            }
          ],
        model: this.state.conversation.model
      };

      this.setState( (prev) => (
        {
          question: '',
          conversation: {
            ...prev.conversation,
            messages: [...prev.conversation.messages, { role: 'user', content: question }]
          }
        }
      ));

      const requestBodyJson = JSON.stringify(requestBodyObj);

      // start spinner
      this.setState({ isLoading: true });
      fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + groqApiKey
        },
        body: requestBodyJson
      })
      .then((res) => res.json())
      .then((res) => {
        console.log(res);
        this.setState((prev) => (
          {
            question: '',
            conversation: {
              ...prev.conversation,
              messages: [...prev.conversation.messages, { role: 'system', content: res.choices[0].message.content }]
            }
          }
        ));
      })
      .catch(console.warn)
      .finally(() => this.setState({ isLoading: false }));
    }
  } 

  handleEnter = e => {
    if (e.key == 'Enter' && !this.state.isLoading) this.sendQuestion(null);
  }

  render() {
    return (
      <Flex direction="column" height="100vh" p="3" gap="3" style={{margin: '10px'}}>
        {/* Header */}
        <Box>
          <Text size="4" weight="bold">
            <Strong>AI Chat</Strong>
          </Text>
        </Box>

        {/* Conversation area */}
        <div 
          ref={this.messagesRef}
          style={{
            flex: 1,                    
            overflowY: 'auto', // makes content scrollable
            scrollBehavior: 'smooth',
            height: '600px', // if overflows this
            border: "1px solid #ccc",
            borderRadius: 8,
            backgroundColor: "#fafafa"
          }}
        >
          <Box p="2" style={{padding: '2px'}}>
            {this.state.conversation.messages.length === 0 ? (
              <Text color="gray">No messages yet…</Text>
            ) : (
              this.state.conversation.messages.map((msg, i) => {
                if (true || i>=this.state.conversation.messages.length-2) {
                // Remove <think>...</think>
                const cleaned = msg.content.replace(/<think>[\s\S]*?<\/think>/, '').trim();
                return (
                  <div key={i}>
                    <h5>{msg.role == 'user' ? <PersonIcon /> : <DesktopIcon />} {msg.role.replace('user', 'You:').replace('system', 'AI:')}</h5>
                    <ReactMarkdown>{cleaned}</ReactMarkdown>
                  </div>
                );
              } else return <div key={i}></div>
              })
            )}
          </Box>
        </div>

        {/* Input bar or Spinner */}

        {this.state.isLoading ? <Box style={{minWidth: '95vw', minHeight: '40px'}}><Spinner size="3"/></Box> :

          <Box onKeyDown={this.handleEnter}>
            <p>
              <input type="text" id="inputQuestion" name="inputQuestion" placeholder="Ask…"
              style={{minWidth: '90vw', minHeight: '40px', marginRight: '5px', borderRadius: '10px'}}
              onChange={e=>this.setState({question: e.target.value})} />
              <IconButton onClick={this.sendQuestion} id='btnSend' name='btnSend' aria-label='btnSend' style={{marginTop: '0.5rem', cursor: 'pointer'}}>
                <PaperPlaneIcon />
              </IconButton>
            </p>
          </Box>
        }
      </Flex>
    );
  }
}
