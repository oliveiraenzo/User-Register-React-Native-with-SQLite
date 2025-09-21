import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import { Alert, StyleSheet, Text, View, TextInput, TouchableOpacity, Keyboard } from 'react-native';
import * as DbService from './services/dbservice';

export default function App() {

  const [nome, setNome] = useState("");
  const [codigo, setCodigo] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmaSenha, setConfirmaSenha] = useState("");

  useEffect(() => {
    processamentoUseEffect();
  }, []);

  async function processamentoUseEffect() {
    try {
      await DbService.criarTabelaUsuario();
    } catch (error) {
      Alert.alert("Erro ao criar a tabela de usuário: " + error.message);
    }
  }

  function verificarCodigo() {
    if (codigo.length == 0) {
      Alert.alert("Por favor, preencha o código.");
      return false;
    }
    return true;
  }

  function verificarNome() {
    if (nome.length == 0) {
      Alert.alert("Por favor, preencha o nome.");
      return false;
    }
    return true;
  }

  function verificarEmail() {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) {
      Alert.alert("Por favor, preencha um email válido.");
      return false;
    }
    return true;
  }

  function verificarSenha() {
    const regex = /^(?=.*[A-Z])(?=.*[0-9])(?=.{5,})/;
    if (!regex.test(senha)) {
      Alert.alert("A senha deve ter pelo menos 5 caracteres, 1 letra maiúscula e 1 número.");
      return false;
    }
    return true;
  }

  function verificarConfirmaSenha() {
    if (confirmaSenha !== senha) {
      Alert.alert("A confirmação da senha não coincide com a senha.");
      return false;
    }
    return true;
  }

  function validar() {
    if (verificarCodigo() &&
        verificarNome() &&
        verificarEmail() &&
        verificarSenha() &&
        verificarConfirmaSenha()) {
      return true;
    }
    return false;
  }

  function limpar() {
    setNome("");
    setCodigo("");
    setEmail("");
    setSenha("");
    setConfirmaSenha("");
  }

  async function salvar() {
    if (validar()) {
      let usuarioExistente = await DbService.buscaUsuario(codigo);

      let objusuario = {
        codigo: codigo,
        nome: nome,
        email: email,
        senha: senha,
      };

      try {
        let resposta = false;
        if (usuarioExistente) {
          resposta = await DbService.atualizaUsuario(objusuario);
        } else {
          resposta = await DbService.adicionaUsuario(objusuario);
        }

        if (resposta) {
          Alert.alert("Usuário salvo com sucesso!");
        } else {
          Alert.alert("Erro ao salvar o usuário.");
        }

        Keyboard.dismiss();
        limpar();
      } catch (error) {
        Alert.alert("Erro ao salvar o usuário: " + error.message);
      }
    }
  }

  async function carregar() {
    if (!verificarCodigo()) {
        return;
    }
    try {
      let usuario = await DbService.buscaUsuario(codigo);
      if (usuario) {
        setNome(usuario.nome);
        setEmail(usuario.email);
        setSenha(usuario.senha);
        setConfirmaSenha(usuario.senha);
      } else {
        Alert.alert("Nenhum usuário encontrado com este código.");
        limpar();
      }
    } catch (error) {
      Alert.alert("Erro ao carregar o usuário: " + error.message);
    }
  }

  async function efetivaExclusao() {
    try {
      await DbService.excluiTodosUsuarios();
      limpar();
      Alert.alert('Todos os usuários foram excluídos com sucesso!');
    }
    catch (e) {
      Alert.alert(e.message);
    }
  }

  function apagarTudo() {
    if (Alert.alert('Muita atenção!!!', 'Confirma a exclusão de todos os usuários?',
      [
        {
          text: 'Sim, confirmo!',
          onPress: () => {
            efetivaExclusao();
          }
        },
        {
          text: 'Não!!!',
          style: 'cancel'
        }
      ]));
  }

  function removerElemento() {
    if (!verificarCodigo()) {
        return;
    }
    Alert.alert('Atenção', 'Confirma a remoção do usuário?',
      [
        {
          text: 'Sim',
          onPress: () => efetivaRemoverUsuario(),
        },
        {
          text: 'Não',
          style: 'cancel',
        }
      ]);
  }

  async function efetivaRemoverUsuario() {
    try {
      let resposta = await DbService.excluiUsuario(codigo);
      if (resposta) {
        Keyboard.dismiss();
        limpar();
        Alert.alert('Usuário apagado com sucesso!!!');
      } else {
        Alert.alert('Usuário não encontrado.');
      }
    } catch (e) {
      Alert.alert(e.message);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.tituloPrincipal}>Cadastro de Usuário</Text>

      <View style={styles.areaCadastro}>
        <View style={styles.areaCodigo}>
          <Text style={styles.texto}>Codigo:</Text>
          <TextInput
            style={styles.campoCodigo}
            onChangeText={setCodigo}
            value={codigo}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.areaNome}>
          <Text style={styles.texto}>Nome:</Text>
          <TextInput
            style={styles.campoNome}
            onChangeText={setNome}
            value={nome}
          />
        </View>

        <View style={styles.areaEmail}>
          <Text style={styles.texto}>Email:</Text>
          <TextInput
            style={styles.campoEmail}
            onChangeText={setEmail}
            value={email}
            keyboardType="email-address"
          />
        </View>

        <View style={styles.areaSenha}>
          <Text style={styles.texto}>Senha:</Text>
          <TextInput
            style={styles.campoSenha}
            onChangeText={setSenha}
            value={senha}
            secureTextEntry
          />
        </View>

        <View style={styles.areaConfirmaSenha}>
          <Text style={styles.texto}>Confirma Senha:</Text>
          <TextInput
            style={styles.campoSenha}
            onChangeText={setConfirmaSenha}
            value={confirmaSenha}
            secureTextEntry
          />
        </View>

        <View style={styles.areaBotoes}>
          <TouchableOpacity style={styles.botao} onPress={salvar}>
            <Text style={styles.textoBotao}>Salvar</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.botao} onPress={carregar}>
            <Text style={styles.textoBotao}>Carregar</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.botao} onPress={limpar}>
            <Text style={styles.textoBotao}>Limpar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.areaBotoes}>
            <TouchableOpacity style={styles.botao} onPress={removerElemento}>
                <Text style={styles.textoBotao}>Remover</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.botao} onPress={apagarTudo}>
                <Text style={styles.textoBotao}>Apagar Tudo</Text>
            </TouchableOpacity>
        </View>

        <StatusBar style="auto" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  tituloPrincipal: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  areaCadastro: {
    width: '100%',
    alignItems: 'center',
  },
  areaCodigo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  texto: {
    fontSize: 16,
    marginRight: 10,
    width: 80,
  },
  campoCodigo: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  areaNome: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  campoNome: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  areaEmail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  campoEmail: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  areaSenha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  campoSenha: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  areaConfirmaSenha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  areaBotoes: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 10,
  },
  botao: {
    backgroundColor: '#007bff',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
});